// Genangan air: memantulkan dunia (bidang cermin, sedikit buram) dengan riak yang bergeser menurut frame. Aturan 29 nomor 7, 8, 16.
import React, { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { petaDerau } from "../../LightingSystem/GayaNyata";

const V = `attribute float dalam; varying float vD; varying vec3 vW; varying vec4 vP; uniform mat4 cermin;
void main(){ vD=dalam; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vP=cermin*w; gl_Position=projectionMatrix*viewMatrix*w; }`;
const F = `varying float vD; varying vec3 vW; varying vec4 vP; uniform sampler2D gambar,derau; uniform float t; uniform vec3 cincin[3];
void main(){
  if(vD<=0.) discard;
  float isi=smoothstep(0.,.022,vD);
  vec2 r=(texture2D(derau,vW.xz*vec2(.10,.16)+vec2(t*.008,t*.005),1.5).gb+texture2D(derau,vW.xz*vec2(.19,.31)-vec2(t*.006,t*.009),1.5).gb-1.)*.9;
  // Cincin riak di tempat kaki atau tetes air menyentuh genangan
  for(int i=0;i<3;i++){ vec2 d=vW.xz-cincin[i].xy; float j=length(d),R=cincin[i].z; r+=normalize(d+1e-5)*sin((j-R)*46.)*exp(-abs(j-R)*7.)*.55*exp(-max(R-.3,0.)*1.9)*step(.01,R); }
  float jauh=length(cameraPosition-vW); vec3 v=(cameraPosition-vW)/jauh; vec2 u=vP.xy/vP.w*.5+.5;
  vec2 g=vec2(r.x,r.y)*(.021/(1.+jauh*.06));
  vec3 c=vec3(0.); float s=0.;
  for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){ float w=exp(-float(x*x+y*y)*.35); c+=texture2D(gambar,u+g+vec2(float(x)*.0009,float(y)*.0017)).rgb*w; s+=w; } c/=s;
  float fr=mix(.46,.95,pow(1.-clamp(v.y,0.,1.),2.2));
  vec3 dasar=mix(vec3(.30,.27,.25),vec3(.13,.14,.17),smoothstep(0.,.06,vD));
  vec3 h=mix(dasar,c*vec3(.95,.98,1.02),fr);
  h+=vec3(.16,.15,.13)*smoothstep(.007,.002,vD)*smoothstep(0.,.002,vD);
  gl_FragColor=vec4(h,isi*.95);
}`;

/** `bentuk` = petak tanah datar di y 0 dengan atribut \`dalam\` (meter di bawah muka air; negatif = kering). Tanah diberi nama "tanah" supaya tidak ikut terpantul. */
export const Genangan: React.FC<{ bentuk: THREE.BufferGeometry; cincin?: [number, number, number][]; rinci?: number }> = ({ bentuk, cincin = [], rinci = 0.55 }) => {
  const f = useCurrentFrame(), size = useThree((s) => s.size);
  const a = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(Math.round(size.width * rinci), Math.round(size.height * rinci), { samples: 4, colorSpace: THREE.SRGBColorSpace });
    (rt as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true; rt.texture.internalFormat = "RGBA8";
    const m = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, toneMapped: false, uniforms: { gambar: { value: rt.texture }, derau: { value: petaDerau() }, t: { value: 0 }, cermin: { value: new THREE.Matrix4() }, cincin: { value: [0, 1, 2].map(() => new THREE.Vector3()) } } });
    return { rt, m, kam: new THREE.PerspectiveCamera() };
  }, [size.width, size.height, rinci]);
  a.m.uniforms.t.value = f / 30;
  [0, 1, 2].forEach((i) => a.m.uniforms.cincin.value[i].set(...(cincin[i] ?? [0, 0, 0])));
  useFrame(({ gl, scene, camera }) => {
    camera.updateMatrixWorld();
    const p = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld), d = camera.getWorldDirection(new THREE.Vector3()), k = a.kam;
    k.position.set(p.x, -p.y, p.z); k.up.set(0, 1, 0); k.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z);
    k.projectionMatrix.copy(camera.projectionMatrix); k.projectionMatrixInverse.copy(camera.projectionMatrixInverse); k.updateMatrixWorld();
    a.m.uniforms.cermin.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse);
    const tutup: THREE.Object3D[] = [];
    scene.traverse((o) => { if (o.visible && o.name === "tanah") { tutup.push(o); o.visible = false; } });
    // Peta bayangan cukup digambar sekali: dipakai pantulan, lalu dipakai lagi oleh gambar utama
    gl.shadowMap.autoUpdate = true; gl.setRenderTarget(a.rt); gl.clear(); gl.render(scene, k); gl.setRenderTarget(null); gl.shadowMap.autoUpdate = false;
    tutup.forEach((o) => { o.visible = true; });
  }, 0.5);
  return <mesh name="tanah" geometry={bentuk} material={a.m} renderOrder={2} frustumCulled={false} />;
};

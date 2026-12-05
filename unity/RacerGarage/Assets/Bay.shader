Shader "Racer/Bay" {
 SubShader { Pass {
 Cull Off
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 struct V { float4 p:POSITION; float3 n:NORMAL; float4 c:COLOR; };
 struct F { float4 p:SV_POSITION; float4 c:COLOR; float3 n:TEXCOORD0; float3 eye:TEXCOORD1; };
 F vert(V v) {
   F o; o.p=UnityObjectToClipPos(v.p);
   o.n=UnityObjectToWorldNormal(v.n);
   o.eye=WorldSpaceViewDir(v.p);
   o.c=v.c; return o;
 }
 float strip(float d,float width) { return 1-smoothstep(0,width,abs(d)); }
 fixed4 frag(F i):SV_Target {
   if(i.c.a<.5) return i.c;
   float3 eye=normalize(i.eye), n=normalize(i.n);
   if(dot(eye,n)<0)n=-n;
   float3 r=reflect(-eye,n);
   float rim=pow(1-saturate(dot(eye,n)),3);
   float3 cyan=float3(.13,.72,1), pink=float3(1,.06,.39);
   float3 paint=i.c.rgb*(.44+.61*saturate(n.y)+.18*abs(n.x));
   paint+=lerp(pink,cyan,r.x*.5+.5)*(.55*rim+.10);
   paint+=cyan*(strip(r.x+.71*r.y-.65,.048)+.25*strip(r.x+.71*r.y-.65,.19));
   paint+=pink*(strip(r.z-.44*r.y+.6,.035)+.26*strip(r.z-.44*r.y+.6,.17));
   paint+=float3(.78,.89,1)*(.8*strip(r.y-.86,.032)+.20*strip(r.y-.86,.11));
   return fixed4(paint,1);
 }
 ENDCG
 } }
}

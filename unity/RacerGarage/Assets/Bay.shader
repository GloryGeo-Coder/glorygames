Shader "Racer/Bay" {
 SubShader { Pass {
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 struct V { float4 p:POSITION; float3 n:NORMAL; float4 c:COLOR; };
 struct F { float4 p:SV_POSITION; float4 c:COLOR; };
 F vert(V v) {
   F o; o.p=UnityObjectToClipPos(v.p);
   float3 n=UnityObjectToWorldNormal(v.n);
   float3 eye=normalize(WorldSpaceViewDir(v.p));
   float3 r=reflect(-eye,n);
   float rim=pow(1-saturate(dot(eye,n)),3);
   float3 paint=v.c.rgb*(.43+.65*saturate(n.y)+.3*saturate(n.x));
   paint+=float3(.15,.75,1)*rim*.55+float3(.95,.55,.23)*saturate(-n.x)*rim;
   paint+=smoothstep(.94,.995,abs(r.x))*.44+smoothstep(.98,.999,r.y)*.75;
   o.c=float4(lerp(v.c.rgb,paint,v.c.a),1); return o;
 }
 fixed4 frag(F i):SV_Target {return i.c;}
 ENDCG
 } }
}

using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Scripting;

public sealed class Garage : MonoBehaviour {

    Material finish;
    Transform turntable;
    readonly List<Transform> wheels = new List<Transform>();
    readonly List<GameObject> bars = new List<GameObject>();
    string model;
    float yaw = 32;
    bool spinning;
    [DllImport("__Internal")] static extern void GarageReady();

    // Reflect Z to convert the source GLB basis. Reverse winding below.
    static Vector3 Read(BinaryReader b) => new Vector3(b.ReadSingle(), b.ReadSingle(), -b.ReadSingle());

    Transform Part(string label, List<Vector3> v, List<Vector3> n, List<Color32> c, Transform parent) {
        var indices = new int[v.Count];
        for (int i=0;i<v.Count;i+=3) {indices[i]=i; indices[i+1]=i+2; indices[i+2]=i+1;}
        var mesh = new Mesh {name=label};
        mesh.SetVertices(v); mesh.SetNormals(n); mesh.SetColors(c); mesh.triangles=indices;
        var go=new GameObject(label);
        go.transform.SetParent(parent,false);
        go.AddComponent<MeshFilter>().sharedMesh=mesh;
        go.AddComponent<MeshRenderer>().sharedMaterial=finish;
        return go.transform;
    }

    void Load(string name) {
        if (model==name) return;
        var resource=Resources.Load<TextAsset>(name);
        if (!resource) return;
        foreach (MeshFilter f in turntable.GetComponentsInChildren<MeshFilter>()) {
            Destroy(f.sharedMesh); Destroy(f.gameObject);
        }
        wheels.Clear();
        model=name;
        using var b=new BinaryReader(new MemoryStream(resource.bytes));
        var v=new List<Vector3>(); var n=new List<Vector3>(); var c=new List<Color32>();
        Vector3 pivot=Vector3.zero;
        bool wheel=false;
        void Flush() {
            if(v.Count==0) return;
            var part=Part(wheel?"Wheel":"Body",v,n,c,turntable);
            part.localPosition=pivot;
            if(wheel) wheels.Add(part);
            v.Clear(); n.Clear(); c.Clear();
        }
        while(b.BaseStream.Position<b.BaseStream.Length) {
            var p=Read(b); var normal=Read(b); var origin=Read(b);
            var color=new Color32(b.ReadByte(),b.ReadByte(),b.ReadByte(),255);
            bool tyre=b.ReadByte()!=0;
            if(origin!=pivot || tyre!=wheel) Flush();
            pivot=origin; wheel=tyre;
            v.Add(p); n.Add(normal); c.Add(color);
        }
        Flush();
    }

    static Vector3 Polar(float a,float r,float y) => new Vector3(Mathf.Sin(a)*r,y,Mathf.Cos(a)*r);
    GameObject Strip(float start,float end,float inner,float outer,float low,float high,Color32 color,int count) {
        var v=new List<Vector3>(); var n=new List<Vector3>(); var c=new List<Color32>();
        color.a=0;
        for(int i=0;i<count;i++){
            float a=Mathf.Lerp(start,end,i/(float)count), b=Mathf.Lerp(start,end,(i+1f)/count);
            var p=Polar(a,inner,low); var q=Polar(b,inner,low);
            var s=Polar(a,outer,high); var t=Polar(b,outer,high);
            v.AddRange(new[]{p,q,s,s,q,t});
            for(int k=0;k<6;k++){n.Add(Vector3.up);c.Add(color);}
        }
        return Part("Bay lighting",v,n,c,transform).gameObject;
    }

    void Start() {
        Application.targetFrameRate=30;
        finish=Resources.Load<Material>("WorkshopFinish");
        if (!finish || !finish.shader || !finish.shader.isSupported)
            throw new System.InvalidOperationException("WorkshopFinish unavailable on this device");
        turntable=new GameObject("Display").transform;
        var cam=new GameObject("Camera").AddComponent<Camera>();
        cam.clearFlags=CameraClearFlags.SolidColor;
        cam.backgroundColor=new Color32(9,16,34,255);
        cam.fieldOfView=39;
        cam.transform.position=new Vector3(0,3.05f,8.1f);
        cam.transform.LookAt(new Vector3(0,.74f,0));
        float circle=2*Mathf.PI;
        var ice=new Color32(51,239,239,255);
        var gold=new Color32(255,191,60,255);
        Strip(0,circle,0,3.45f,-.03f,-.03f,new Color32(27,41,57,255),96);
        Strip(0,circle,0,2.35f,-.021f,-.021f,new Color32(11,22,38,255),96);
        Strip(0,circle,3.39f,3.44f,0,0,ice,96);
        Strip(0,circle,3.25f,3.26f,0,0,gold,96);
        for(int i=0;i<15;i++){
            float a=(i-7.5f)*.089f;
            bars.Add(Strip(a,a+.069f,2.97f,3.15f,0,0,i<5?ice:i<10?gold:new Color32(226,112,255,255),3));
        }
        Load("coupe_blue");
        if (wheels.Count!=4) throw new System.InvalidOperationException("Incomplete car mesh");
        GarageReady();
    }

    [Preserve] public void Show(string value) {
        var fields=value.Split('|');
        if(fields.Length!=6) return;
        Load(fields[0]);
        yaw=int.Parse(fields[1]);
        spinning=fields[2]=="1";
        for(int i=0;i<15;i++) bars[i].SetActive(i%5<int.Parse(fields[3+i/5]));
    }
    void Update() {
        if (!turntable) return;
        turntable.localRotation=Quaternion.Euler(0,yaw,0);
        if(spinning) foreach(var wheel in wheels) wheel.Rotate(320*Time.deltaTime,0,0);
    }
}

using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using System;

public static class GarageBuild {
    public static void Build() {
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        var rig = new GameObject("Garage").AddComponent<Garage>();
        rig.paint = Shader.Find("Racer/Bay");
        if (!rig.paint || ShaderUtil.ShaderHasError(rig.paint)) throw new Exception("Garage shader unavailable");
        if (!EditorSceneManager.SaveScene(scene, "Assets/Bay.unity")) throw new Exception("Scene save failed");
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip;
        PlayerSettings.WebGL.decompressionFallback = true;
        PlayerSettings.WebGL.dataCaching = false;
        PlayerSettings.productName = "Veyra Bay Garage";
        PlayerSettings.companyName = "WebGameArena";
        var result = BuildPipeline.BuildPlayer(new[]{"Assets/Bay.unity"}, Environment.GetEnvironmentVariable("WGA_OUT"), BuildTarget.WebGL, BuildOptions.None);
        if (result.summary.result != BuildResult.Succeeded) throw new Exception("Web build failed");
    }
}

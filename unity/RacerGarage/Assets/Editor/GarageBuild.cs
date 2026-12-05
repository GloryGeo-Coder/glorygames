using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using System;

public static class GarageBuild {
    public static void Build() {
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        new GameObject("Garage").AddComponent<Garage>();
        var shader = AssetDatabase.LoadAssetAtPath<Shader>("Assets/Bay.shader");
        if (!shader || ShaderUtil.ShaderHasError(shader)) throw new Exception("Garage shader unavailable");
        // Explicit material asset keeps the Web shader variant and avoids a
        // transient scene reference created by a headless editor.
        AssetDatabase.CreateAsset(new Material(shader), "Assets/Resources/WorkshopFinish.mat");
        AssetDatabase.SaveAssets();
        if (!Resources.Load<Material>("WorkshopFinish")) throw new Exception("Missing showroom material");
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

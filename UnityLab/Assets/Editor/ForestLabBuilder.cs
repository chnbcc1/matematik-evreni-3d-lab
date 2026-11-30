using System;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

public static class ForestLabBuilder {
 const string Models="Assets/Models/";
 [MenuItem("Matematik Evreni/01 - Orman prototipini kur")]
 public static void Setup(){
  if(!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())return;
  if(!AssetDatabase.IsValidFolder("Assets/Generated"))AssetDatabase.CreateFolder("Assets","Generated");
  var pipe=AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>("Assets/Generated/MobileURP.asset");
  if(pipe==null){pipe=UniversalRenderPipelineAsset.Create();AssetDatabase.CreateAsset(pipe,"Assets/Generated/MobileURP.asset");pipe.LoadBuiltinRendererData();}
  pipe.renderScale=1f;pipe.msaaSampleCount=2;pipe.shadowDistance=18;pipe.shadowCascadeCount=1;pipe.supportsHDR=false;
  GraphicsSettings.defaultRenderPipeline=pipe;QualitySettings.renderPipeline=pipe;EditorUtility.SetDirty(pipe);
  PlayerSettings.colorSpace=ColorSpace.Linear;PlayerSettings.defaultInterfaceOrientation=UIOrientation.AutoRotation;
  PlayerSettings.allowedAutorotateToLandscapeLeft=true;PlayerSettings.allowedAutorotateToLandscapeRight=true;PlayerSettings.allowedAutorotateToPortrait=true;PlayerSettings.allowedAutorotateToPortraitUpsideDown=false;
  PlayerSettings.productName="Matematik Evreni Unity Lab";PlayerSettings.companyName="Matematik Evreni";
  var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
  RenderSettings.ambientMode=AmbientMode.Trilight;RenderSettings.ambientSkyColor=new Color(.72f,.8f,.68f);RenderSettings.ambientEquatorColor=new Color(.49f,.55f,.42f);RenderSettings.ambientGroundColor=new Color(.28f,.24f,.17f);
  RenderSettings.fog=true;RenderSettings.fogMode=FogMode.Exponential;RenderSettings.fogDensity=.038f;RenderSettings.fogColor=new Color(.55f,.63f,.51f);
  var light=new GameObject("Gunes").AddComponent<Light>();light.type=LightType.Directional;light.color=new Color(1,.86f,.65f);light.intensity=1.6f;light.shadows=LightShadows.Soft;light.transform.rotation=Quaternion.Euler(51,-135,0);RenderSettings.sun=light;
  var env=new GameObject("Orman");int count=0;foreach(var path in System.IO.Directory.GetFiles(Models,"forest-*.glb")){var part=Spawn(System.IO.Path.GetFileName(path),"Orman bolumu "+count++);part.transform.SetParent(env.transform,false);}if(count==0)throw new Exception("Orman GLB bolumleri eksik");foreach(var v in env.GetComponentsInChildren<Renderer>()){v.shadowCastingMode=ShadowCastingMode.Off;v.receiveShadows=true;}
  var erdem=Character("erdem-balanced.glb","Erdem",1.7f);var ciko=Character("ciko-balanced.glb","Ciko",.6f);
  var cam=new GameObject("Takip kamerasi").AddComponent<Camera>();cam.tag="MainCamera";cam.clearFlags=CameraClearFlags.SolidColor;cam.backgroundColor=RenderSettings.fogColor;cam.fieldOfView=48;cam.nearClipPlane=.05f;cam.farClipPlane=100;cam.allowHDR=false;cam.transform.position=new Vector3(0,2.85f,-5.6f);cam.transform.LookAt(Vector3.up*1.05f);
  cam.gameObject.AddComponent<AudioListener>();
  var controller=new GameObject("Orman kontrol").AddComponent<ForestLabController>();controller.erdem=erdem.transform;controller.ciko=ciko.transform;controller.followCamera=cam;controller.collision=AssetDatabase.LoadAssetAtPath<TextAsset>(Models+"collision.json");
  if(controller.collision==null)throw new Exception("collision.json eksik");
  EditorSceneManager.SaveScene(scene,"Assets/Generated/ForestLab.unity");
  EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene("Assets/Generated/ForestLab.unity",true)};
  AssetDatabase.SaveAssets();Debug.Log("ForestLab hazir. Play ile test edin. Unity derleme ve cihaz testi ayrica yapilmalidir.");
 }
 static GameObject Spawn(string file,string name){var prefab=AssetDatabase.LoadAssetAtPath<GameObject>(Models+file);if(prefab==null)throw new Exception("GLB import eksik: "+file);var o=(GameObject)PrefabUtility.InstantiatePrefab(prefab);o.name=name;return o;}
 static GameObject Character(string file,string name,float height){var root=new GameObject(name);var model=Spawn(file,name+" model");model.transform.SetParent(root.transform,false);var renderers=model.GetComponentsInChildren<Renderer>();if(renderers.Length==0)throw new Exception(name+" mesh eksik");var bounds=renderers[0].bounds;foreach(var v in renderers)bounds.Encapsulate(v.bounds);var s=height/Mathf.Max(.001f,bounds.size.y);model.transform.localScale=Vector3.one*s;model.transform.localPosition=new Vector3(-bounds.center.x,-bounds.min.y,-bounds.center.z)*s;foreach(var v in renderers){v.shadowCastingMode=ShadowCastingMode.On;v.receiveShadows=true;}foreach(var v in model.GetComponentsInChildren<SkinnedMeshRenderer>()){int i=v.sharedMesh.GetBlendShapeIndex("RelaxedFingers");if(i>=0)v.SetBlendShapeWeight(i,100);}
 if(!model.GetComponentInChildren<Animation>())Debug.LogWarning(name+" icin glTFast Inspector Animation Method = Legacy secilmeli ve sahne yeniden kurulmalidir.");return root;}
 [MenuItem("Matematik Evreni/02 - Windows test build")]
 public static void WindowsBuild(){BuildPipeline.BuildPlayer(new[]{"Assets/Generated/ForestLab.unity"},"Builds/Windows/MatematikEvreni.exe",BuildTarget.StandaloneWindows64,BuildOptions.Development);}
 [MenuItem("Matematik Evreni/03 - iOS Xcode projesi")]
 public static void IOSBuild(){BuildPipeline.BuildPlayer(new[]{"Assets/Generated/ForestLab.unity"},"Builds/iOS",BuildTarget.iOS,BuildOptions.Development);}
}

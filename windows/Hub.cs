using System;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Drawing;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
class Hub:Form {
 static bool silent;
const string runPath=@"Software\Microsoft\Windows\CurrentVersion\Run";
void Startup(string cmd){
 bool enabled=false;
 try{
 {
 string val="\""+Application.ExecutablePath+"\" --tray";
 using(var key=Microsoft.Win32.Registry.CurrentUser.OpenSubKey(runPath,cmd!="ready")){
 if(key!=null){
 if(cmd=="startup-on")key.SetValue("DovatrackPublic",val);
 if(cmd=="startup-off")key.DeleteValue("DovatrackPublic",false);
 enabled=String.Equals(key.GetValue("DovatrackPublic") as string,val,StringComparison.OrdinalIgnoreCase);}
 else if(cmd=="startup-on"){using(var entry=Microsoft.Win32.Registry.CurrentUser.CreateSubKey(runPath)){entry.SetValue("DovatrackPublic",val);enabled=true;}}
 }}
 }catch(Exception ex){if(cmd!="ready")Error("Не удалось изменить автозапуск. "+ex.Message);}
 w.CoreWebView2.PostWebMessageAsJson(json.Serialize(new{startup=enabled}));
}
 static string local=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),docs=Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),home=Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),root=Path.Combine(local,"DovatrackPublic"),url="https://dovatrack.local/";
 static string[] ids={"sk","bg","cp","wi","de"},folders={docs+@"\My Games\Skyrim Special Edition\Saves",local+@"\Larian Studios\Baldur's Gate 3\PlayerProfiles",home+@"\Saved Games\CD Projekt Red\Cyberpunk 2077",docs+@"\The Witcher 3\gamesaves",Path.GetDirectoryName(local)+@"\LocalLow\ZAUM Studio\Disco Elysium\SaveGames"},patterns={"*.ess","*.lsv","sav.dat","*.sav","*.ntwtf.zip"};
 static string[] stamps=new string[5],custom=new string[5];
 WebView2 w=new WebView2(); NotifyIcon tray=new NotifyIcon(); Timer timer=new Timer{Interval=15000};bool exit,busy,again;
 JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=int.MaxValue};
 [DllImport("user32.dll")] static extern uint RegisterWindowMessage(string s);
 [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h,uint m,IntPtr a,IntPtr b);
 static uint show=RegisterWindowMessage("DovatrackPublic.Show.020");
 protected override void WndProc(ref Message m){if(m.Msg==show)Restore();base.WndProc(ref m);}
 [STAThread]static void Main(string[] args){
 silent=args.Contains("--tray");
 bool first;using(var mutex=new System.Threading.Mutex(true,"Local\\DovatrackPublicCatalog",out first)){
 if(!first){if(!silent)PostMessage((IntPtr)65535,show,IntPtr.Zero,IntPtr.Zero);return;}
 Directory.CreateDirectory(root);Application.EnableVisualStyles();Application.Run(new Hub());}}
 void Restore(){silent=false;Opacity=1;ShowInTaskbar=true;Show();if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;Activate();}
 void Quit(){exit=true;Close();}
 Hub(){
 Text="Dovatrack  •  Игровая библиотека";BackColor=Color.FromArgb(14,17,22);Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);MinimumSize=new Size(790,590);Size=new Size(1250,845);StartPosition=FormStartPosition.CenterScreen;
 if(silent){Opacity=0;ShowInTaskbar=false;}
 Controls.Add(w);w.Dock=DockStyle.Fill;
 tray.Icon=Icon;tray.Text="Dovatrack • Фоновая проверка";tray.DoubleClick+=delegate{Restore();};
 var menu=new ContextMenuStrip();menu.Items.Add("Открыть Dovatrack",null,delegate{Restore();});menu.Items.Add("Проверить сохранения",null,delegate{Scan(true);});menu.Items.Add("Выход",null,delegate{Quit();});tray.ContextMenuStrip=menu;
 FormClosing+=(s,e)=>{if(!exit&&e.CloseReason==CloseReason.UserClosing){e.Cancel=true;Hide();tray.ShowBalloonTip(2000,"Dovatrack","Проверка продолжается. Для выхода откройте меню значка в трее.",ToolTipIcon.Info);}else{exit=true;timer.Stop();tray.Dispose();}};
 timer.Tick+=delegate{Scan(false);};Shown+=Init;
 }
 void Error(string s){MessageBox.Show(s,Text);}
 async void Init(object sender,EventArgs args){try{
 for(int i=0;i<5;i++){string p=Path.Combine(root,ids[i]+".path");if(File.Exists(p))custom[i]=File.ReadAllText(p);}
 var env=await CoreWebView2Environment.CreateAsync(null,root+@"\Browser");await w.EnsureCoreWebView2Async(env);
 var core=w.CoreWebView2;core.Settings.AreDefaultContextMenusEnabled=false;core.Settings.AreDevToolsEnabled=false;core.Settings.IsStatusBarEnabled=false;
 core.NewWindowRequested+=(s,e)=>e.Handled=true;core.NavigationStarting+=(s,e)=>e.Cancel=e.Uri!=url;
 core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
 core.WebResourceRequested+=(s,e)=>{bool ok=e.Request.Uri==url;e.Response=env.CreateWebResourceResponse(ok?typeof(Hub).Assembly.GetManifestResourceStream("app.html"):Stream.Null,ok?200:404,ok?"OK":"Missing","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");};
 core.WebMessageReceived+=Message;tray.Visible=true;core.Navigate(url);if(silent)Hide();
 }catch(Exception e){Error("Проверьте наличие Microsoft Edge WebView2 Runtime. "+e.Message);Quit();}}
 void Message(object sender,CoreWebView2WebMessageReceivedEventArgs e){
 if(e.Source!=url)return;string cmd=e.TryGetWebMessageAsString();

 if(cmd=="startup-on"||cmd=="startup-off"){Startup(cmd);return;}if(cmd=="ready"){Startup(cmd);Scan(true);timer.Start();return;}if(cmd=="scan"){Scan(true);return;}if(cmd=="exit"){Quit();return;}
 if(cmd.StartsWith("backup:")){using(var d=new SaveFileDialog{Filter="JSON|*.json",FileName="Dovatrack-2.json",OverwritePrompt=true}){if(d.ShowDialog(this)==DialogResult.OK)try{File.WriteAllText(d.FileName,cmd.Substring(7),new System.Text.UTF8Encoding(false));}catch(Exception ex){Error(ex.Message);}}return;}
 int i=Array.IndexOf(ids,cmd.Split('/').Last());if(i<0)return;
 try{if(cmd.StartsWith("pick/")){using(var d=new FolderBrowserDialog{Description="Папка сохранений игры",ShowNewFolderButton=false}){if(d.ShowDialog(this)!=DialogResult.OK)return;custom[i]=d.SelectedPath;}}
 else if(cmd.StartsWith("auto/"))custom[i]=null;else return;
 string path=Path.Combine(root,ids[i]+".path");if(custom[i]==null)File.Delete(path);else File.WriteAllText(path,custom[i]);Scan(true);
 }catch(Exception ex){Error(ex.Message);}}
 static byte[] Read(string path,int i){
 using(var f=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)){
 if(f.Length>110000000||f.Length<5)throw new IOException();
 if(i==4){using(var z=new ZipArchive(f,ZipArchiveMode.Read))foreach(var a in z.Entries.Where(x=>x.Name.EndsWith(".json")&&x.Length<40000000).OrderByDescending(x=>x.Length))using(var r=new StreamReader(a.Open())){var t=r.ReadToEnd();if(t.Contains("aquiredJournalTasks"))return System.Text.Encoding.UTF8.GetBytes(t);}throw new IOException();}
 using(var b=new BinaryReader(f))return b.ReadBytes((int)f.Length);}}
 static string Stamp(FileInfo f){f.Refresh();return f.FullName+f.Length+"."+f.LastWriteTimeUtc.Ticks;}
 string ReadLatest(int i,bool force){
 string id=ids[i],folder=custom[i]??folders[i];bool manual=custom[i]!=null;
 try{
 var dirs=new List<string>{folder};if(!manual&&i==0)dirs.Add(docs+@"\My Games\Skyrim\Saves");
 var f=dirs.Where(Directory.Exists).SelectMany(d=>new DirectoryInfo(d).EnumerateFiles(patterns[i],SearchOption.AllDirectories)).OrderByDescending(x=>x.LastWriteTimeUtc).FirstOrDefault();
 if(f==null){stamps[i]=null;return json.Serialize(new{id,folder,manual,error="Сохранения не найдены"});}
 var source=f;if(i==2)source=f.Directory.GetFiles("metadata*.json").OrderByDescending(x=>x.LastWriteTimeUtc).First();
 var stamp=Stamp(f)+Stamp(source);if(!force&&stamps[i]==stamp)return null;
 if((DateTime.UtcNow-source.LastWriteTimeUtc).TotalSeconds<2)throw new IOException();
 var bytes=Read(source.FullName,i);if(stamp!=Stamp(f)+Stamp(source))throw new IOException();
 var msg=json.Serialize(new{id,folder,manual,file=f.Directory.Name+@"\"+f.Name,time=f.LastWriteTimeUtc.ToString("o"),payload=Convert.ToBase64String(bytes)});stamps[i]=stamp;return msg;
 }catch{stamps[i]=null;return json.Serialize(new{id,folder,manual,error="Не удалось прочитать файл. Повтор через 15 с"});}}
 async void Scan(bool force){
 if(busy){again|=force;return;}busy=true;
 try{for(int i=0;i<5&&!exit;i++){var msg=await Task.Run(()=>ReadLatest(i,force));if(exit)return;if(msg!=null)w.CoreWebView2.PostWebMessageAsJson(msg);}
 if(!exit)w.CoreWebView2.PostWebMessageAsJson("{\"tick\":true}");}
 catch(Exception e){if(!exit)Error(e.Message);}finally{busy=false;if(again&&!exit){again=false;Scan(true);}}}
}

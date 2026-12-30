// Akame.exe: setup, background process, tray icon. The same file also runs as her window (window.cs) and her ears (ears.cs).
//   Akame.exe               asks when and where she should show up, then starts her
//   Akame.exe --background  what the Startup folder runs
using System;using System.Collections.Generic;using System.Diagnostics;using System.Drawing;using System.Drawing.Drawing2D;using System.IO;using System.IO.Compression;using System.Reflection;using System.Runtime.InteropServices;using System.Text;using System.Text.RegularExpressions;using System.Threading;using System.Windows.Forms;
[assembly:AssemblyTitle("Akame Judges You")][assembly:AssemblyProduct("Akame Judges You")][assembly:AssemblyCompany("Xevrane")][assembly:AssemblyCopyright("MIT License, Xevrane")]

static class App{
 public const string Name="Akame Judges You",Key="Local\\AkameJudgesYou";
 [DllImport("user32")]static extern bool SetProcessDPIAware();
 static string Or(string v,string d){v=Environment.GetEnvironmentVariable(v);return string.IsNullOrEmpty(v)?d:v;} // the two variables are for testing
 public static readonly string Home=Or("AKAME_HOME",Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"AkameJudgesYou"));
 static readonly string Links=Environment.GetEnvironmentVariable("AKAME_LINKS");
 public static string StartupLink{get{return Path.Combine(Links??Environment.GetFolderPath(Environment.SpecialFolder.Startup),"Akame.lnk");}}
 static string MenuLink{get{return Path.Combine(Links!=null?Links+"\\menu":Environment.GetFolderPath(Environment.SpecialFolder.Programs),"Akame.lnk");}}
 public static string Me{get{return Application.ExecutablePath;}}
 public static string Exe{get{return Path.Combine(Home,"Akame.exe");}}
 static string Files{get{return Path.Combine(Home,"app");}}
 public static string SettingsFile{get{return Path.Combine(Home,"settings.json");}}
 public static string Settings(){try{return File.ReadAllText(SettingsFile);}catch{return"";}}
 public static bool Installed{get{return File.Exists(SettingsFile);}}

 [STAThread]static void Main(string[] a){
  string what=a.Length>0?a[0]:"";
  if(what=="--ears"){Ears.Run();return;}
  if(what=="--window"){Pet.Settings=OpenSettings;Pet.Main();return;}
  SetProcessDPIAware();Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  if(what=="--background"){Background.Run(a.Length>1&&a[1]=="hello");return;}
  bool first;using(new Mutex(true,Key+".setup",out first)){if(!first)return;
   try{Application.Run(new Choose());if(leftover)Sweep();}catch(Exception e){Oops(e);}}}
 public static void Oops(Exception e){MessageBox.Show("Something went wrong:\n\n"+e.Message,Name,MessageBoxButtons.OK,MessageBoxIcon.Error);}
 public static void OpenSettings(){try{Process.Start(new ProcessStartInfo(Exe){UseShellExecute=false});}catch{}}

 // ---- her files
 public static void Unpack(){
  Directory.CreateDirectory(Home);
  using(var z=Assembly.GetExecutingAssembly().GetManifestResourceStream("app.zip")){
   string stamp=Path.Combine(Files,"version.txt"),v=Assembly.GetExecutingAssembly().ManifestModule.ModuleVersionId.ToString();
   if(File.Exists(stamp)&&File.ReadAllText(stamp)==v)return;
   Retry(delegate{if(Directory.Exists(Files))Directory.Delete(Files,true);});
   using(var zip=new ZipArchive(z))zip.ExtractToDirectory(Files);File.WriteAllText(stamp,v);}}
 public static void Copy(){if(string.Equals(Path.GetFullPath(Me),Path.GetFullPath(Exe),StringComparison.OrdinalIgnoreCase))return;
  Retry(delegate{File.Copy(Me,Exe,true);});try{File.Delete(Exe+":Zone.Identifier");}catch{}}
 static void Retry(Action f){for(int i=0;;i++)try{f();return;}catch(Exception e){if(i>24||!(e is IOException||e is UnauthorizedAccessException))throw;Thread.Sleep(200);}}
 static void Link(string at,string args,string about){Directory.CreateDirectory(Path.GetDirectoryName(at));
  var t=Type.GetTypeFromProgID("WScript.Shell");object sh=Activator.CreateInstance(t),l=t.InvokeMember("CreateShortcut",BindingFlags.InvokeMethod,null,sh,new object[]{at});var lt=l.GetType();
  Action<string,string> set=delegate(string n,string v){lt.InvokeMember(n,BindingFlags.SetProperty,null,l,new object[]{v});};
  set("TargetPath",Exe);set("Arguments",args);set("WorkingDirectory",Home);set("Description",about);lt.InvokeMember("Save",BindingFlags.InvokeMethod,null,l,null);}
 public static void Links_(bool startup){if(startup)Link(StartupLink,"--background","Starts Akame with Windows");else File.Delete(StartupLink);Link(MenuLink,"","Change when and where Akame shows up");}
 public static Process Node(string extra,bool talk){
  var p=new ProcessStartInfo(Path.Combine(Files,"node.exe"),"akame.js --app \""+SettingsFile+"\" \""+Me+"\" "+Process.GetCurrentProcess().Id+" "+extra);
  p.WorkingDirectory=Files;p.UseShellExecute=false;p.CreateNoWindow=true;p.RedirectStandardError=true;p.RedirectStandardInput=p.RedirectStandardOutput=talk;p.EnvironmentVariables.Remove("NODE_OPTIONS");return Process.Start(p);}

 // ---- start and stop
 public static bool Running{get{Mutex m;if(!Mutex.TryOpenExisting(Key,out m))return false;m.Dispose();return true;}}
 public static void Start(bool hello){Process.Start(new ProcessStartInfo(Exe,"--background"+(hello?" hello":"")){UseShellExecute=false,WorkingDirectory=Home});}
 public static void Stop(){if(!Running)return;using(var e=new EventWaitHandle(false,EventResetMode.AutoReset,Key+".stop"))e.Set();for(int i=0;i<50&&Running;i++)Thread.Sleep(100);}
 public static void Remove(){Stop();File.Delete(StartupLink);File.Delete(MenuLink);Retry(delegate{if(Directory.Exists(Files))Directory.Delete(Files,true);});
  foreach(var f in new[]{SettingsFile,Path.Combine(Home,"errors.txt")})File.Delete(f);
  if(!string.Equals(Path.GetFullPath(Me),Path.GetFullPath(Exe),StringComparison.OrdinalIgnoreCase)){Retry(delegate{File.Delete(Exe);});try{Directory.Delete(Home);}catch{}}
  else leftover=true;}
 static bool leftover; // a running exe cannot delete itself, so this happens on the way out
 static void Sweep(){Process.Start(new ProcessStartInfo("cmd.exe","/c ping -n 3 127.0.0.1 >nul & del \""+Exe+"\" & rmdir \""+Home+"\""){UseShellExecute=false,CreateNoWindow=true,WorkingDirectory=Path.GetTempPath()});}
}

// ---- runs all day: keeps her alive and holds the tray icon
static class Background{
 static Process node;static bool leaving;static int crashes;
 public static void Run(bool hello){
  bool mine;using(var m=new Mutex(true,App.Key,out mine)){if(!mine)return;
   using(var stop=new EventWaitHandle(false,EventResetMode.AutoReset,App.Key+".stop"))using(var tray=new NotifyIcon()){
    stop.Reset();try{App.Unpack();}catch(Exception e){App.Oops(e);return;}
    var ui=new Control();ui.CreateControl();var handle=ui.Handle;Action quit=delegate{leaving=true;try{node.Kill();}catch{}Application.Exit();};
    ThreadPool.RegisterWaitForSingleObject(stop,delegate{try{ui.BeginInvoke(quit);}catch{}},null,-1,true);
    tray.Icon=Icon.ExtractAssociatedIcon(App.Me);tray.Text="Akame is judging you";
    var menu=new ContextMenu();menu.MenuItems.Add("Settings",delegate{App.OpenSettings();});menu.MenuItems.Add("Quit",delegate{quit();});tray.ContextMenu=menu;tray.DoubleClick+=delegate{App.OpenSettings();};tray.Visible=true;
    Launch(hello?"hello":"",ui,quit);Application.Run();tray.Visible=false;}}}
 static void Launch(string extra,Control ui,Action quit){
  var began=DateTime.Now;node=App.Node(extra,false);var errors=new StringBuilder();
  node.ErrorDataReceived+=delegate(object s,DataReceivedEventArgs e){if(e.Data!=null&&errors.Length<20000)errors.AppendLine(e.Data);};node.BeginErrorReadLine();
  node.EnableRaisingEvents=true;node.Exited+=delegate(object s,EventArgs e){if(leaving)return;int code=((Process)s).ExitCode;if(code==0){ui.BeginInvoke(quit);return;}
   try{File.WriteAllText(Path.Combine(App.Home,"errors.txt"),DateTime.Now+"\r\n"+errors);}catch{}
   if((DateTime.Now-began).TotalMinutes>5)crashes=0;if(++crashes>3){ui.BeginInvoke((Action)delegate{MessageBox.Show("Akame keeps crashing. The details are in\n"+Path.Combine(App.Home,"errors.txt"),App.Name);quit();});return;}
   Thread.Sleep(1000);ui.BeginInvoke((Action)delegate{Launch("",ui,quit);});};}
}

// ---- setup, step 1: when
static class Look{
 public static readonly Color Paper=Color.FromArgb(250,248,246),Ink=Color.FromArgb(24,24,34),Soft=Color.FromArgb(98,96,108),Red=Color.FromArgb(190,36,48),Line=Color.FromArgb(214,209,206),Night=Color.FromArgb(38,42,60);
 public static float S=Graphics.FromHwnd(IntPtr.Zero).DpiX/96f;
 public static int P(double v){return(int)Math.Round(v*S);}
 public static Font F(double px,bool bold){return new Font(bold?"Segoe UI Semibold":"Segoe UI",(float)(px*S),GraphicsUnit.Pixel);}
 public static GraphicsPath Round(RectangleF r,float k){var p=new GraphicsPath();p.AddArc(r.X,r.Y,k,k,180,90);p.AddArc(r.Right-k,r.Y,k,k,270,90);p.AddArc(r.Right-k,r.Bottom-k,k,k,0,90);p.AddArc(r.X,r.Bottom-k,k,k,90,90);p.CloseFigure();return p;}
 public static Label Text(string t,double px,bool bold,Color c,int x,int y,int w,int h){var l=new Label();l.Text=t;l.Font=F(px,bold);l.ForeColor=c;l.BackColor=Color.Transparent;l.SetBounds(P(x),P(y),P(w),P(h));l.UseMnemonic=false;return l;}
 public static Button Button(string t,bool main,int x,int y,int w){var b=new Button();b.Text=t;b.Font=F(15,true);b.FlatStyle=FlatStyle.Flat;b.FlatAppearance.BorderColor=main?Red:Line;b.BackColor=main?Red:Color.White;b.ForeColor=main?Color.White:Ink;b.FlatAppearance.MouseOverBackColor=main?Color.FromArgb(164,28,40):Color.FromArgb(243,239,237);b.SetBounds(P(x),P(y),P(w),P(42));b.Cursor=Cursors.Hand;return b;}
}
class Card:RadioButton{ // a radio button that looks like a card, so the arrow keys and screen readers still work
 string more;public Card(string t,string m,int y){Text=t;more=m;AccessibleDescription=m;SetBounds(Look.P(304),Look.P(y),Look.P(392),Look.P(84));Cursor=Cursors.Hand;SetStyle(ControlStyles.UserPaint|ControlStyles.AllPaintingInWmPaint|ControlStyles.OptimizedDoubleBuffer,true);}
 protected override void OnPaint(PaintEventArgs e){var g=e.Graphics;g.SmoothingMode=SmoothingMode.AntiAlias;g.Clear(Look.Paper);float b=Look.S*(Checked?2f:1f);
  using(var p=Look.Round(new RectangleF(b,b,Width-2*b-1,Height-2*b-1),Look.P(16)))using(var f=new SolidBrush(Color.White))using(var l=new Pen(Checked?Look.Red:Look.Line,b)){g.FillPath(f,p);g.DrawPath(l,p);}
  float d=Look.P(18),cx=Look.P(20),cy=(Height-d)/2;using(var l=new Pen(Checked?Look.Red:Look.Soft,1.6f*Look.S))g.DrawEllipse(l,cx,cy,d,d);if(Checked)using(var f=new SolidBrush(Look.Red))g.FillEllipse(f,cx+d*.26f,cy+d*.26f,d*.48f,d*.48f);
  TextRenderer.DrawText(g,Text,Look.F(16,true),new Point(Look.P(52),Look.P(17)),Look.Ink,TextFormatFlags.NoPadding);TextRenderer.DrawText(g,more,Look.F(13.5,false),new Point(Look.P(52),Look.P(43)),Look.Soft,TextFormatFlags.NoPadding);
  if(Focused&&ShowFocusCues)ControlPaint.DrawFocusRectangle(g,new Rectangle(Look.P(6),Look.P(6),Width-Look.P(12),Height-Look.P(12)));}
}
class Choose:Form{
 Card always,errors;CheckBox startup;Button next;bool had=App.Installed;
 public Choose(){
  string s=App.Settings();bool quiet=s.Contains("\"errors\"");
  Text=App.Name;Icon=Icon.ExtractAssociatedIcon(App.Me);BackColor=Look.Paper;FormBorderStyle=FormBorderStyle.FixedSingle;MaximizeBox=false;StartPosition=FormStartPosition.CenterScreen;ClientSize=new Size(Look.P(728),Look.P(432));
  Controls.Add(Look.Text(had?"Change how she lives here":"When should Akame show up?",24,true,Look.Ink,304,32,410,38));
  Controls.Add(Look.Text("She listens to every cmd and PowerShell window.",14,false,Look.Soft,305,72,400,24));
  always=new Card("All the time","She sits on your screen and watches you work.",112);errors=new Card("Only when something fails","She stays hidden until you get an error.",208);always.Checked=!quiet;errors.Checked=quiet;Controls.Add(always);Controls.Add(errors);
  startup=new CheckBox();startup.Text="Start her with Windows";startup.Font=Look.F(14,false);startup.ForeColor=Look.Ink;startup.Checked=!had||File.Exists(App.StartupLink);startup.SetBounds(Look.P(306),Look.P(306),Look.P(300),Look.P(28));Controls.Add(startup);
  next=Look.Button("Next: choose her place",true,496,366,200);next.Click+=Go;Controls.Add(next);AcceptButton=next;
  if(had){var r=Look.Button("Remove Akame",false,304,366,150);r.ForeColor=Look.Soft;r.Click+=Remove;Controls.Add(r);}
  DoubleBuffered=true;}
 protected override void OnPaint(PaintEventArgs e){base.OnPaint(e);var g=e.Graphics;using(var b=new SolidBrush(Look.Night))g.FillRectangle(b,0,0,Look.P(272),Height);
  using(var i=Image.FromStream(Assembly.GetExecutingAssembly().GetManifestResourceStream("setup.png"))){g.InterpolationMode=InterpolationMode.HighQualityBicubic;int w=Look.P(262),h=w*i.Height/i.Width;g.DrawImage(i,Look.P(4),ClientSize.Height-h,w,h);}}
 void Go(object o,EventArgs e){
  next.Enabled=false;next.Text="One moment...";string when=errors.Checked?"errors":"always";bool boot=startup.Checked;
  new Thread(delegate(){try{App.Stop();App.Unpack();App.Copy();BeginInvoke((Action)delegate{Hide();new Place(this,when,boot).Show();});}
   catch(Exception x){BeginInvoke((Action)delegate{App.Oops(x);Close();});}}){IsBackground=true}.Start();}
 void Remove(object o,EventArgs e){if(MessageBox.Show("Remove Akame from this PC?\n\nThis deletes her files, her settings and her startup shortcut.",App.Name,MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
  try{App.Remove();MessageBox.Show("She's gone. She wasn't angry.",App.Name);}catch(Exception x){App.Oops(x);}Close();}
}
// ---- step 2: where. She is already on the screen, and you drag her around
class Place:Form{
 Process node;string home,when;bool boot,done;Form first;
 public Place(Form f,string w,bool b){first=f;when=w;boot=b;var m=Regex.Match(App.Settings(),"\"home\":(\\{[^}]*\\})");home=m.Success?m.Groups[1].Value:"{\"x\":0,\"y\":0}";
  Text=App.Name;Icon=Icon.ExtractAssociatedIcon(App.Me);BackColor=Look.Paper;FormBorderStyle=FormBorderStyle.FixedSingle;MaximizeBox=MinimizeBox=false;TopMost=true;ClientSize=new Size(Look.P(468),Look.P(156));
  StartPosition=FormStartPosition.Manual;var a=Screen.PrimaryScreen.WorkingArea;Location=new Point(a.X+(a.Width-Width)/2,a.Y+a.Height/6);
  Controls.Add(Look.Text("Where should she live?",20,true,Look.Ink,24,18,420,32));Controls.Add(Look.Text("Drag her with the mouse, then keep her there.",14,false,Look.Soft,25,52,420,24));
  var d=Look.Button("Default place",false,24,94,150);d.Click+=delegate{try{node.StandardInput.WriteLine("default");node.StandardInput.Flush();}catch{}};Controls.Add(d);
  var k=Look.Button("Keep her here",true,294,94,150);k.Click+=Keep;Controls.Add(k);AcceptButton=k;}
 protected override void OnShown(EventArgs e){base.OnShown(e);try{node=App.Node("place",true);}catch(Exception x){App.Oops(x);Close();return;}
  node.OutputDataReceived+=delegate(object s,DataReceivedEventArgs l){if(l.Data!=null&&l.Data.StartsWith("home "))home=l.Data.Substring(5);};node.BeginOutputReadLine();node.BeginErrorReadLine();}
 void Keep(object o,EventArgs e){try{File.WriteAllText(App.SettingsFile,"{\"when\":\""+when+"\",\"home\":"+home+"}");App.Links_(boot);done=true;}catch(Exception x){App.Oops(x);}Close();}
 protected override void OnFormClosed(FormClosedEventArgs e){base.OnFormClosed(e);try{node.Kill();node.WaitForExit(3000);}catch{}
  if(App.Installed)App.Start(done);first.Close();} // closed without choosing: she goes on as before
}

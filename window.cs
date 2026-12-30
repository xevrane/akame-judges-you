// Transparent always-on-top window. Reads frames from akame.js on stdin, reports the mouse and hotkeys on stdout.
using System;using System.IO;using System.Runtime.InteropServices;using System.Threading;using System.Windows.Forms;using System.Drawing;using System.Diagnostics;
class Pet:Form{
 [StructLayout(LayoutKind.Sequential)]struct P{public int x,y;public P(int a,int b){x=a;y=b;}}
 [StructLayout(LayoutKind.Sequential,Pack=1)]struct Blend{public byte op,flags,alpha,fmt;}
 [StructLayout(LayoutKind.Sequential)]struct Bih{public int size,w,h;public short planes,bits;public int comp,img,xp,yp,used,imp;}
 [DllImport("user32")]static extern bool UpdateLayeredWindow(IntPtr h,IntPtr dst,ref P pos,ref P size,IntPtr src,ref P sp,int key,ref Blend b,int flags);
 [DllImport("user32")]static extern bool GetCursorPos(out P p);
 [DllImport("user32")]static extern bool SetProcessDPIAware();
 [DllImport("user32")]static extern bool RegisterHotKey(IntPtr h,int id,int mod,int vk);
 [DllImport("user32")]static extern bool ShowWindow(IntPtr h,int c);
 [DllImport("gdi32")]static extern IntPtr CreateCompatibleDC(IntPtr h);
 [DllImport("gdi32")]static extern IntPtr CreateDIBSection(IntPtr dc,ref Bih b,int u,out IntPtr bits,IntPtr s,int o);
 [DllImport("gdi32")]static extern IntPtr SelectObject(IntPtr dc,IntPtr o);
 [DllImport("gdi32")]static extern bool DeleteObject(IntPtr o);
 [DllImport("dwmapi")]static extern int DwmFlush();
 static readonly object gate=new object();
 static void Say(string s){lock(gate){try{Console.Out.Write(s+"\n");Console.Out.Flush();}catch{Environment.Exit(0);}}}
 IntPtr hwnd;
 protected override CreateParams CreateParams{get{var c=base.CreateParams;c.ExStyle|=0x80000|0x8|0x80|0x8000000;return c;}} // layered, topmost, no taskbar button, never takes focus
 protected override bool ShowWithoutActivation{get{return true;}}
 public static Action Settings; // only the app has settings
 Pet(){FormBorderStyle=FormBorderStyle.None;ShowInTaskbar=false;StartPosition=FormStartPosition.Manual;Location=new Point(-5000,0);
  var m=new ContextMenu();if(Settings!=null)m.MenuItems.Add("Settings",delegate{Settings();});m.MenuItems.Add("Quit (for real)",delegate{Say("quit");});ContextMenu=m;}
 protected override void OnHandleCreated(EventArgs e){base.OnHandleCreated(e);hwnd=Handle;
  for(int i=0;i<10;i++)if(!RegisterHotKey(hwnd,i,0x4003,0x30+i))Say("nokey "+i); // Ctrl+Alt+0..9
  if(!RegisterHotKey(hwnd,10,0x4003,0x51))Say("nokey Q");
  Screens();
  new Thread(Frames){IsBackground=true}.Start();}
 static void Screens(){var a=Screen.PrimaryScreen.WorkingArea;var t="screen "+a.X+" "+a.Y+" "+a.Width+" "+a.Height; // the main screen comes first
  foreach(var o in Screen.AllScreens)if(!o.Primary){a=o.WorkingArea;t+=" "+a.X+" "+a.Y+" "+a.Width+" "+a.Height;}Say(t);}
 protected override void WndProc(ref Message m){
  if(m.Msg==0x7E||m.Msg==0x1A&&m.WParam.ToInt32()==0x2F)BeginInvoke((Action)Screens); // resolution or taskbar changed
  if(m.Msg==0x312)Say(m.WParam.ToInt32()==10?"quit":"key "+m.WParam.ToInt32());
  if(m.Msg==0x201){Capture=true;Say("down");}if(m.Msg==0x202){Capture=false;Say("up");}
  base.WndProc(ref m);}
 static bool Fill(Stream s,byte[] b,int n){int k=0;while(k<n){int r=s.Read(b,k,n-k);if(r<=0)return false;k+=r;}return true;}
 void Frames(){
  var s=Console.OpenStandardInput();var head=new byte[16];byte[] buf=new byte[0];IntPtr dc=CreateCompatibleDC(IntPtr.Zero),bmp=IntPtr.Zero,bits=IntPtr.Zero,first=IntPtr.Zero;int cw=0,ch=0;bool shown=false;var sw=Stopwatch.StartNew();double last=0;
  while(Fill(s,head,16)){
   int x=BitConverter.ToInt32(head,0),y=BitConverter.ToInt32(head,4),w=BitConverter.ToInt32(head,8),h=BitConverter.ToInt32(head,12);
   if(w==0){ShowWindow(hwnd,0);shown=false;continue;}
   int n=w*h*4;if(buf.Length<n)buf=new byte[n];if(!Fill(s,buf,n))break;
   if(w!=cw||h!=ch){var bi=new Bih();bi.size=40;bi.w=w;bi.h=-h;bi.planes=1;bi.bits=32;IntPtr nb=CreateDIBSection(dc,ref bi,0,out bits,IntPtr.Zero,0);IntPtr old=SelectObject(dc,nb);if(bmp!=IntPtr.Zero)DeleteObject(bmp);else first=old;bmp=nb;cw=w;ch=h;}
   unsafe{fixed(byte* f=buf){uint* a=(uint*)f,o2=(uint*)bits;for(int i=0,m=n/4;i<m;i++){uint v=a[i];o2[i]=(v&0xff00ff00)|((v&0xff)<<16)|((v>>16)&0xff);}}} // the canvas is RGBA, Windows wants BGRA
   var p=new P(x,y);var z=new P(w,h);var o=new P(0,0);var b=new Blend();b.alpha=255;b.fmt=1;
   UpdateLayeredWindow(hwnd,IntPtr.Zero,ref p,ref z,dc,ref o,0,ref b,2);
   if(!shown){ShowWindow(hwnd,8);shown=true;}
   do DwmFlush();while(sw.Elapsed.TotalMilliseconds-last<14.5);last=sw.Elapsed.TotalMilliseconds;
   P c;GetCursorPos(out c);Say("f "+c.x+" "+c.y);
  }
  Environment.Exit(0);}
 [STAThread]internal static void Main(){SetProcessDPIAware();Application.Run(new Pet());}
}

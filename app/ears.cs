// Ears. Looks at the text in open cmd and PowerShell windows, and tells akame.js when a command finished and whether it failed.
// It only reads. Nothing is typed, changed or saved, and the text never leaves this process except for the command and its folder.
using System;using System.Collections.Generic;using System.IO;using System.Runtime.InteropServices;using System.Text;using System.Text.RegularExpressions;using System.Threading;
static class Ears{
 [StructLayout(LayoutKind.Sequential)]struct XY{public short X,Y;}
 [StructLayout(LayoutKind.Sequential)]struct Info{public XY size,cursor;public ushort attr;public short l,t,r,b;public XY max;}
 [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)]struct Proc{public int size,usage,pid;public IntPtr heap;public int module,threads,parent,pri,flags;[MarshalAs(UnmanagedType.ByValTStr,SizeConst=260)]public string exe;}
 delegate bool Handler(int type);
 [DllImport("kernel32")]static extern bool AttachConsole(int pid);
 [DllImport("kernel32")]static extern bool FreeConsole();
 [DllImport("kernel32")]static extern bool SetConsoleCtrlHandler(Handler h,bool add);
 [DllImport("kernel32")]static extern int GetConsoleProcessList(int[] list,int n);
 [DllImport("kernel32",CharSet=CharSet.Unicode)]static extern IntPtr CreateFile(string name,uint access,int share,IntPtr sec,int mode,int flags,IntPtr t);
 [DllImport("kernel32")]static extern bool CloseHandle(IntPtr h);
 [DllImport("kernel32")]static extern bool GetConsoleScreenBufferInfo(IntPtr h,out Info i);
 [DllImport("kernel32",CharSet=CharSet.Unicode)]static extern bool ReadConsoleOutputCharacter(IntPtr h,[Out]char[] s,int n,XY at,out int read);
 [DllImport("kernel32")]static extern bool ReadConsoleOutputAttribute(IntPtr h,[Out]ushort[] s,int n,XY at,out int read);
 [DllImport("kernel32")]static extern IntPtr CreateToolhelp32Snapshot(int flags,int pid);
 [DllImport("kernel32",CharSet=CharSet.Unicode)]static extern bool Process32FirstW(IntPtr h,ref Proc p);
 [DllImport("kernel32",CharSet=CharSet.Unicode)]static extern bool Process32NextW(IntPtr h,ref Proc p);

 // "C:\code>dir" or "PS C:\code> dir", with an optional "(venv) " in front
 static readonly Regex Prompt=new Regex(@"^(?:\([^)]{1,40}\) ?)?(PS )?((?:[A-Za-z]:\\|\\\\)[^<>|""?*]*)>+ ?(.*)$");
 const RegexOptions Ml=RegexOptions.Multiline|RegexOptions.CultureInvariant;
 // the terminal itself could not do it
 static readonly Regex Shell=new Regex(@"is not recognized as (an internal or external command|(the|a) name of a cmdlet)|^The system cannot find the |^The syntax of the command is incorrect|^Access is denied|^Could Not Find |^File Not Found|^Invalid (switch|parameter)|^A subdirectory or file .* already exists|^The filename, directory name|was unexpected at this time|^\s*\+ CategoryInfo |^fatal: ",Ml);
 // the program it ran broke
 static readonly Regex Broke=new Regex(@"^\s*(Uncaught )?([\w$]+\.)*[\w$]*(Error|Exception)( \[\w+\])?:|^Uncaught |Traceback \(most recent call last\)|^Unhandled exception|^Exception in thread|^npm (ERR!|error)|^(fatal|error|panic|ERROR)(\[\w+\])?: |^error( |\[)\w*\d|: (fatal )?error( [A-Z]+\d+)?: |\berror TS\d+|^thread '.*' panicked|^Segmentation fault|BUILD FAILED|^FAILED\b|^(Tests|# fail)\s*:?\s+[1-9]\d*( failed)?|can't open file|is not a git command|^ ! \[(remote )?rejected\]|command not found|^Error: |^make: \*\*\*",Ml);
 static readonly Regex Looks=new Regex(@"^\s*(type|cat|more|less|find|findstr|grep|rg|sls|select-string|gc|get-content|echo|write-\w+|dir|ls|tree|help|git\s+(log|diff|show|blame|grep|status))\b",RegexOptions.IgnoreCase|RegexOptions.CultureInvariant);
 public static bool Failed(string cmd,string text,bool redError){
  return Shell.IsMatch(text)||redError||(!Looks.IsMatch(cmd)&&Broke.IsMatch(text));}

 class Term{public bool known,left,busy;public string typed="",last="";public int row,seen;}
 static readonly Dictionary<int,Term> terms=new Dictionary<int,Term>();
 static readonly Handler ignore=delegate(int t){return t<2;}; // Ctrl+C in your terminal is not meant for us
 static Stream pipe;static List<int> shells=new List<int>();

 static List<int> Shells(){var l=new List<int>();var h=CreateToolhelp32Snapshot(2,0);var p=new Proc();p.size=Marshal.SizeOf(typeof(Proc));
  for(bool ok=Process32FirstW(h,ref p);ok;ok=Process32NextW(h,ref p)){var n=p.exe.ToLowerInvariant();if(n=="cmd.exe"||n=="powershell.exe"||n=="pwsh.exe")l.Add(p.pid);}
  CloseHandle(h);return l;}

 static void Look(int pid,HashSet<int> done,int round){
  if(!AttachConsole(pid))return;int[] ids=new int[64];int n=0,top=0,w=0,cy=0,cx=0;char[] s=null;ushort[] a=null;
  try{
   n=Math.Min(64,GetConsoleProcessList(ids,64));for(int i=0;i<n;i++)if(!shells.Contains(ids[i]))ids[i]=pid; // only shells count, not what runs in them
   var h=CreateFile("CONOUT$",0xC0000000,3,IntPtr.Zero,3,0,IntPtr.Zero);if(h==new IntPtr(-1))return;
   try{Info i;if(!GetConsoleScreenBufferInfo(h,out i))return;w=i.size.X;cy=i.cursor.Y;cx=i.cursor.X;top=Math.Max(0,cy-119);int len=w*(cy-top+1),got;
    s=new char[len];a=new ushort[len];var at=new XY();at.Y=(short)top;if(!ReadConsoleOutputCharacter(h,s,len,at,out got)||got<len)return;ReadConsoleOutputAttribute(h,a,len,at,out got);}
   finally{CloseHandle(h);}
  }finally{FreeConsole();}
  // several shells can share one window: they are one terminal
  Term t=null;for(int i=0;i<n;i++){Term o;if(t==null&&terms.TryGetValue(ids[i],out o))t=o;}
  if(t==null)t=new Term();for(int i=0;i<n;i++){done.Add(ids[i]);terms[ids[i]]=t;}terms[pid]=t;t.seen=round;
  Read(t,s,a,w,cy-top,cx,cy);}

 static void Read(Term t,char[] s,ushort[] a,int w,int cur,int cx,int cy){
  var rows=new string[cur+1];for(int i=0;i<=cur;i++)rows[i]=new string(s,i*w,w).Replace('\0',' ').TrimEnd();
  var m=Prompt.Match(rows[cur]);
  if(!m.Success){t.left=true;t.busy=true;return;}                              // something is running
  if(m.Groups[3].Value.Trim()!=""){t.left=true;t.busy=false;t.typed=rows[cur];return;}      // you are typing
  if(cx<m.Groups[3].Index-1)return;
  string all=string.Join("\n",rows);bool same=all==t.last&&cy==t.row,moved=t.left||!same;
  if(!t.known){t.known=true;Keep(t,all,cy);return;}
  if(!moved)return;
  // the same screen again: either you deleted what you typed, or the same command failed in the same way on a full screen
  if(same&&!t.busy){int b=t.last.TrimEnd().LastIndexOf('\n');if(t.typed==""||b<0||!Ran(rows,cur,t.typed)){Keep(t,all,cy);return;}}
  int from=-1;if(t.typed!="")for(int i=cur-1;i>=0;i--)if(rows[i]==t.typed||(rows[i].StartsWith(t.typed,StringComparison.Ordinal)&&Prompt.IsMatch(rows[i]))){from=i;break;}
  if(from<0)for(int i=cur-1;i>=0;i--)if(Prompt.IsMatch(rows[i])){from=i;break;}
  bool typed=t.typed!="",busy=t.busy;string typedRow=t.typed;Keep(t,all,cy);
  var c=from>=0?Prompt.Match(rows[from]):typed?Prompt.Match(typedRow):null;if(c==null||!c.Success)return;
  string cmd=c.Groups[3].Value;int first=from+1;while(from>=0&&first<cur&&rows[first-1].Length==w){cmd+=rows[first];first++;} // long commands wrap
  cmd=cmd.Trim();if(cmd=="")return;
  bool ps=c.Groups[1].Success,red=false;var text=new StringBuilder();
  for(int i=first;i<cur;i++){text.Append(rows[i]).Append('\n');int k=rows[i].Length-rows[i].TrimStart().Length;if(ps&&rows[i]!=""&&(a[i*w+k]&7)==4&&Regex.IsMatch(rows[i],@"^[A-Za-z][\w.\\-]*\s?: \S"))red=true;}
  Say(!Failed(cmd,text.ToString(),red),cmd,m.Groups[2].Value.Trim());}
 // was this typed far enough to be the command that is on the screen?
 static bool Ran(string[] rows,int cur,string typed){for(int i=cur-1;i>=0;i--)if(Prompt.IsMatch(rows[i])){int p=Prompt.Match(rows[i]).Groups[3].Index;return rows[i].StartsWith(typed,StringComparison.Ordinal)&&(typed.Length-p)>=.6*(rows[i].Length-p);}return false;}
 static void Keep(Term t,string all,int cy){t.last=all;t.row=cy;t.left=t.busy=false;t.typed="";}

 static string Q(string s){var b=new StringBuilder("\"");foreach(char c in s)if(c=='"'||c=='\\')b.Append('\\').Append(c);else if(c<32)b.Append(' ');else b.Append(c);return b.Append('"').ToString();}
 static void Say(bool ok,string cmd,string dir){var b=Encoding.UTF8.GetBytes("{\"ok\":"+(ok?"true":"false")+",\"cmd\":"+Q(cmd)+",\"dir\":"+Q(dir)+"}\n");try{pipe.Write(b,0,b.Length);pipe.Flush();}catch{Environment.Exit(0);}}

 public static void Run(){
  pipe=Console.OpenStandardOutput();var input=Console.OpenStandardInput();
  new Thread(delegate(){var b=new byte[16];try{while(input.Read(b,0,16)>0){}}catch{}Environment.Exit(0);}){IsBackground=true}.Start(); // leaves with akame.js
  SetConsoleCtrlHandler(null,true);
  int listed=Environment.TickCount-9999;for(int round=0;;round++){
   if(Environment.TickCount-listed>800){listed=Environment.TickCount;shells=Shells();var gone=new List<int>();foreach(var k in terms)if(!shells.Contains(k.Key))gone.Add(k.Key);foreach(var k in gone)terms.Remove(k);}
   var done=new HashSet<int>();foreach(int pid in shells)if(!done.Contains(pid)){try{SetConsoleCtrlHandler(ignore,true);Look(pid,done,round);}catch(Exception e){Console.Error.WriteLine(e.Message);}}
   bool typing=false;foreach(var k in terms.Values)if(k.left&&!k.busy)typing=true;Thread.Sleep(typing?25:130);}} // look closer while someone types, a crash can be over in a blink
}

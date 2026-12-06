
import random
def mk(cat,q,a,w,ex='',**kw):
    d=dict(cat=cat,q=q,a=a,w=list(w),ex=ex); d.update(kw); return d
def sform(b):
    if b=='do': return 'does'
    if b.endswith(('ch','sh','s','x')): return b+'es'
    if b.endswith('y') and b[-2] not in 'aeiou': return b[:-1]+'ies'
    return b+'s'
V=[("play","played","played","playing","football"),("watch","watched","watched","watching","TV"),("eat","ate","eaten","eating","lunch"),
("drink","drank","drunk","drinking","milk"),("write","wrote","written","writing","a letter"),("do","did","done","doing","homework"),
("make","made","made","making","a cake"),("buy","bought","bought","buying","a hat"),("visit","visited","visited","visiting","grandma"),
("clean","cleaned","cleaned","cleaning","the room"),("cook","cooked","cooked","cooking","dinner"),("study","studied","studied","studying","English"),
("listen","listened","listened","listening","to music"),("open","opened","opened","opening","the door"),("wash","washed","washed","washing","the dishes"),
("ride","rode","ridden","riding","a bike"),("sing","sang","sung","singing","a song"),("draw","drew","drawn","drawing","a picture"),
("help","helped","helped","helping","her mother"),("bring","brought","brought","bringing","a gift")]
NM=["Nam","Lan","Mai","Minh","Hoa","Tom","Linda","Bao","Trang","Huy"]
def uniq3(c,excl):
    r=[]
    for x in c:
        if x!=excl and x not in r: r.append(x)
    return r[:3]
rnd=random.Random(7)
def vocab(pairs,cat,k_en,k_vn):
    out=[]
    for e,v in pairs[:k_en]:
        out.append(mk(cat,f"Nghĩa của từ “{e}” là gì?",v,rnd.sample([x[1] for x in pairs if x[1]!=v],3),f"{e} = {v}"))
    for e,v in pairs[:k_vn]:
        out.append(mk(cat,f"Từ tiếng Anh nào có nghĩa là “{v}”?",e,rnd.sample([x[0] for x in pairs if x[0]!=e],3),f"{v} = {e}"))
    return out
def build_D():
    D=[];n=0
    for b,p,pp,ing,o in V:
        s=sform(b)
        N=NM[n%10]; n+=1
        D.append(mk("Thì cơ bản",f"{N} ___ {o} every day.",s,uniq3([b,p,ing],s),"'every day' → hiện tại đơn, ngôi 3 số ít thêm -s/-es."))
        N=NM[n%10]; n+=1
        D.append(mk("Thì cơ bản",f"{N} ___ {o} yesterday.",p,uniq3([b,s,ing],p),"'yesterday' → quá khứ đơn."))
        N=NM[n%10]; n+=1
        D.append(mk("Thì cơ bản",f"Look! {N} ___ {o} now.","is "+ing,uniq3([s,p,ing],"is "+ing),"'Look!/now' → hiện tại tiếp diễn: is/are + V-ing."))
        N=NM[n%10]; n+=1
        D.append(mk("Thì cơ bản",f"{N} ___ {o} tomorrow.","will "+b,uniq3([p,ing,"has "+pp],"will "+b),"'tomorrow' → tương lai đơn: will + V."))
    pairs=[("mother","mẹ"),("father","bố"),("brother","anh/em trai"),("sister","chị/em gái"),("grandmother","bà"),("uncle","chú/bác"),("aunt","cô/dì"),
    ("teacher","giáo viên"),("student","học sinh"),("classroom","lớp học"),("library","thư viện"),("homework","bài tập về nhà"),("lesson","bài học"),("exam","kỳ thi"),
    ("notebook","vở"),("pencil","bút chì"),("ruler","thước kẻ"),("bread","bánh mì"),("rice","cơm/gạo"),("chicken","thịt gà"),("fish","cá"),("egg","trứng"),
    ("apple","quả táo"),("banana","quả chuối"),("milk","sữa"),("water","nước"),("vegetable","rau"),("dog","con chó"),("cat","con mèo"),("bird","con chim"),
    ("rabbit","con thỏ"),("horse","con ngựa"),("kitchen","nhà bếp"),("bedroom","phòng ngủ"),("bathroom","phòng tắm"),("garden","khu vườn"),("window","cửa sổ"),
    ("door","cửa ra vào"),("table","cái bàn"),("chair","cái ghế"),("big","to"),("small","nhỏ"),("happy","vui"),("sad","buồn"),("hot","nóng"),("cold","lạnh"),
    ("new","mới"),("old","cũ"),("easy","dễ"),("difficult","khó"),("fast","nhanh"),("slow","chậm"),("morning","buổi sáng"),("evening","buổi tối"),("rainy","có mưa"),
    ("sunny","có nắng"),("run","chạy"),("swim","bơi"),("sleep","ngủ"),("walk","đi bộ"),("laugh","cười"),("wait","chờ đợi"),("hospital","bệnh viện"),
    ("market","chợ"),("bank","ngân hàng"),("park","công viên"),("airport","sân bay"),("farmer","nông dân"),("shop","cửa hàng"),("river","dòng sông")]
    D+=vocab(pairs,"Từ vựng cơ bản",70,50)
    for d in D: d['level']='D'
    return D
def build_C():
    Cq=[]
    units=[("Unit 1 Family life",[("chore","việc nhà"),("household","hộ gia đình"),("breadwinner","trụ cột kinh tế"),("responsibility","trách nhiệm"),("generation","thế hệ"),("routine","thói quen hằng ngày")]),
    ("Unit 2 Humans & environment",[("habitat","môi trường sống"),("species","loài"),("extinct","tuyệt chủng"),("pollution","ô nhiễm"),("nature","thiên nhiên"),("wildlife","động vật hoang dã")]),
    ("Unit 3 Music",[("melody","giai điệu"),("lyrics","lời bài hát"),("concert","buổi hòa nhạc"),("instrument","nhạc cụ"),("composer","nhà soạn nhạc"),("audience","khán giả")]),
    ("Unit 4 Community",[("volunteer","tình nguyện viên"),("donate","quyên góp"),("charity","từ thiện"),("homeless","vô gia cư"),("neighbour","hàng xóm"),("community","cộng đồng")]),
    ("Unit 5 Inventions",[("invention","phát minh"),("device","thiết bị"),("discover","khám phá"),("powerful","mạnh mẽ"),("convenient","tiện lợi"),("experiment","thí nghiệm")]),
    ("Unit 6 Gender equality",[("equal","bình đẳng"),("gender","giới tính"),("opportunity","cơ hội"),("discrimination","sự phân biệt đối xử"),("role","vai trò"),("right","quyền")]),
    ("Unit 7 International organisations",[("organisation","tổ chức"),("member","thành viên"),("peace","hòa bình"),("cooperation","sự hợp tác"),("support","hỗ trợ"),("global","toàn cầu")]),
    ("Unit 8 New ways to learn",[("online","trực tuyến"),("platform","nền tảng"),("flexible","linh hoạt"),("digital","kỹ thuật số"),("skill","kỹ năng"),("distance","khoảng cách")]),
    ("Unit 9 Protecting the environment",[("recycle","tái chế"),("waste","rác thải"),("reduce","giảm"),("protect","bảo vệ"),("energy","năng lượng"),("climate","khí hậu")]),
    ("Unit 10 Ecotourism",[("tourist","du khách"),("destination","điểm đến"),("local","địa phương"),("sustainable","bền vững"),("guide","hướng dẫn viên"),("rainforest","rừng nhiệt đới")])]
    allw=[(e,v,u) for u,l in units for e,v in l]
    for e,v,u in allw:
        Cq.append(mk("Từ vựng theo Unit",f"[{u}] Nghĩa của từ “{e}” là gì?",v,rnd.sample([x[1] for x in allw if x[1]!=v],3),f"{e} = {v}"))
    for i,(b,p,pp,ing,o) in enumerate(V):
        N=NM[i%10]
        Cq.append(mk("Hiện tại hoàn thành",f"{N} has never ___ {o}.",pp,uniq3([b,p,ing,sform(b)],pp),"has/have + V3 (quá khứ phân từ)."))
    ADJ=[("tall","taller","the tallest"),("short","shorter","the shortest"),("big","bigger","the biggest"),("hot","hotter","the hottest"),("cheap","cheaper","the cheapest"),
    ("old","older","the oldest"),("fast","faster","the fastest"),("large","larger","the largest"),("easy","easier","the easiest"),("happy","happier","the happiest"),
    ("heavy","heavier","the heaviest"),("good","better","the best"),("bad","worse","the worst"),("beautiful","more beautiful","the most beautiful"),
    ("expensive","more expensive","the most expensive"),("interesting","more interesting","the most interesting"),("difficult","more difficult","the most difficult"),
    ("important","more important","the most important"),("popular","more popular","the most popular"),("dangerous","more dangerous","the most dangerous")]
    for b,c,s in ADJ:
        irr=b in("good","bad"); long_=c.startswith("more")
        Cq.append(mk("So sánh","The red bag is ___ than the blue bag.",c,[b,s,(b+"er" if (irr or long_) else "more "+b)],"So sánh hơn: adj-er / more adj + than."))
        Cq.append(mk("So sánh","The red bag is ___ of all.",s,[b,c,("the "+b+"est" if (irr or long_) else "the most "+b)],"So sánh nhất: the + adj-est / the most + adj."))
    GER=[("enjoyed",1),("finished",1),("avoided",1),("practised",1),("suggested",1),("didn't mind",1),("wanted",0),("decided",0),("hoped",0),("planned",0),("promised",0),("learned",0)]
    ACT=[("play","playing","football"),("cook","cooking","dinner"),("read","reading","comic books"),("learn","learning","English"),("ride","riding","a bike"),("sing","singing","folk songs"),("draw","drawing","pictures"),("clean","cleaning","the yard"),("write","writing","stories"),("visit","visiting","museums")]
    for i in range(40):
        vi=i%12; ai=(i*3+i//12)%10
        vb,g=GER[vi]; b,ing,o=ACT[ai]; N=NM[i%10]
        if g: Cq.append(mk("V-ing / to V",f"{N} {vb} ___ {o}.",ing,["to "+b,b,b+("d" if b.endswith("e") else "ed")],"Sau enjoy/finish/avoid/practise/suggest/mind dùng V-ing."))
        else: Cq.append(mk("V-ing / to V",f"{N} {vb} ___ {o}.","to "+b,[ing,b,"to "+ing],"Sau want/decide/hope/plan/promise/learn dùng to V."))
    for i in range(20):
        b,p,pp,ing,o=V[i]; N=NM[(i+3)%10]; t=i%4
        forms=[sform(b),p,"is "+ing,"will "+b]
        opts=[f"{N} {f} {o}." for f in forms]
        Cq.append(mk("Nghe hiểu","Nghe và chọn câu em nghe được.",opts[t],[x for j,x in enumerate(opts) if j!=t],"Nghe kỹ dạng của động từ.",speak=opts[t]))
    H="""She is interested ___ music.|in|at|on|for
How ___ homework do you have today?|much|many|few|a few
There aren't ___ chairs in the room.|many|much|a little|little
You ___ wear a helmet when riding a motorbike.|must|might|ought|would
You ___ talk loudly in the library.|mustn't|must|can|might
He is ___ honest boy.|an|a|the|some
I live ___ Hanoi.|in|on|at|to
We go to school ___ Monday to Friday.|from|since|at|in
The film starts ___ 7 p.m.|at|on|in|by
My birthday is ___ June.|in|on|at|from
She is good ___ English.|at|in|on|with
Can you help me ___ my homework?|with|for|at|to
___ you like some tea?|Would|Are|Did|Can
Mai is tired ___ she studied late last night.|because|so|but|although
It rained heavily, ___ we stayed at home.|so|because|but|although
There ___ some milk in the fridge.|is|are|were|have
These ___ my new shoes.|are|is|am|be
I have lived here ___ 2019.|since|for|during|from
She has studied English ___ five years.|for|since|ago|in
Don't forget ___ the lights when you leave.|to turn off|turn off|turned off|turning off""".split("\n")
    for l in H:
        s=l.split("|"); Cq.append(mk("Ngữ pháp nền",s[0],s[1],s[2:]))
    for d in Cq: d['level']='C'
    return Cq

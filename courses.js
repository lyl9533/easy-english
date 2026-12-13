// Each line pairs an expression with a bilingual example, a key word and a dialogue prompt.
const lessons = `咖啡店点单|Ordering Coffee|日常生活|基础
I'd like a ...|我想要一杯……|I'd like a latte, please.|我想要一杯拿铁，谢谢。|latte|拿铁|Hi! What can I get for you?
Can I get it iced?|可以做成冰的吗？|Can I get it iced, please?|麻烦做成冰的，好吗？|iced|加冰的|Would you like that hot?
With oat milk, please.|请换成燕麦奶。|I'll have it with oat milk, please.|请给我加燕麦奶。|oat|燕麦|What kind of milk would you like?
To go, please.|请帮我打包。|Two coffees to go, please.|两杯咖啡，麻烦打包。|coffee|咖啡|Is that for here or to go?
That's all, thanks.|就这些，谢谢。|That's all, thanks. Can I pay by card?|就这些，谢谢。能刷卡吗？|card|卡片|Anything else for you today?

机场值机|At the Airport|旅行出行|基础
I'd like to check in.|我想办理值机。|I'd like to check in for my flight.|我想办理航班值机。|flight|航班|Welcome! How can I help?
Here you go.|给您。|Here you go. This is my passport.|给您，这是我的护照。|passport|护照|Could I see your passport?
Just one bag.|只有一件行李。|I have just one bag to check.|我只有一件行李要托运。|bag|包|How many bags are you checking?
A window seat, please.|请给我靠窗的座位。|Could I have a window seat, please?|可以给我一个靠窗的座位吗？|window|窗户|Where would you like to sit?
Where's the gate?|登机口在哪儿？|Where's the gate for the flight to Rome?|去罗马的航班在哪个登机口？|gate|登机口|Here's your boarding pass. Any questions?

约朋友见面|Making Plans|社交聊天|基础
Are you free tonight?|你今晚有空吗？|Are you free tonight after work?|你今晚下班后有空吗？|tonight|今晚|Hey, what's up?
Let's grab dinner.|一起吃个晚饭吧。|Let's grab dinner near the park.|我们在公园附近吃晚饭吧。|dinner|晚饭|I am! What do you have in mind?
How about seven?|七点怎么样？|How about seven at the station?|七点车站见怎么样？|station|车站|When should we meet?
Sounds good to me.|我觉得不错。|Pizza sounds good to me.|我觉得吃比萨不错。|pizza|比萨|Want to try that new pizza place?
See you then!|到时候见！|See you then! I'll bring the tickets.|到时候见！我会带票。|ticket|票|Great! See you at seven.

会议同步|Team Check-in|职场沟通|进阶
Let's get started.|我们开始吧。|Let's get started with the agenda.|先看看议程，我们开始吧。|agenda|议程|Everyone's here. Shall we begin?
We're on track.|我们进展顺利。|We're on track to meet the deadline.|我们能按计划如期完成。|deadline|截止日期|How's the project going?
One quick question.|有个小问题。|One quick question about the budget.|我想简单问一下预算。|budget|预算|Any questions before we move on?
Let's follow up.|我们再跟进一下。|Let's follow up by email tomorrow.|我们明天发邮件跟进一下。|email|电子邮件|Can we discuss the details later?
I'll take care of it.|我来处理。|I'll take care of it this afternoon.|今天下午我来处理。|afternoon|下午|Who's going to send the notes?

酒店入住|Hotel Check-in|旅行出行|基础
I have a reservation.|我有预订。|I have a reservation under Lee.|我用 Lee 这个名字订了房。|reservation|预订|Good evening. Can I help you?
For two nights.|住两个晚上。|I'm staying for two nights.|我要住两晚。|night|夜晚|How long are you staying?
Is breakfast included?|含早餐吗？|Is breakfast included in the price?|房费里含早餐吗？|breakfast|早餐|Here's your room key. Any questions?
What time is checkout?|几点退房？|What time is checkout tomorrow?|明天几点退房？|checkout|退房|Breakfast is included. Anything else?
Can I leave my bags here?|能把行李寄存在这儿吗？|Can I leave my bags here until noon?|能把行李存在这里到中午吗？|noon|正午|Checkout is at ten. Do you need more time?

商场购物|Shopping for Clothes|日常生活|基础
I'm just looking.|我随便看看。|Thanks, I'm just looking around.|谢谢，我随便看看。|around|四处|Can I help you find something?
Can I try this on?|我能试穿这件吗？|Can I try this jacket on?|我能试试这件外套吗？|jacket|夹克|What do you think of this one?
Do you have a larger size?|有大一号的吗？|Do you have a larger size in blue?|蓝色的有大一号的吗？|size|尺码|How does it fit?
How much is it?|这个多少钱？|How much is it after the discount?|打折后多少钱？|discount|折扣|Here's a larger one. It suits you!
I'll take it.|我要这件。|I'll take it in black.|我要黑色这件。|black|黑色|It's thirty dollars. Would you like it?

聊聊周末|Weekend Stories|社交聊天|进阶
How was your weekend?|你周末过得怎么样？|How was your weekend in London?|你在伦敦的周末过得怎么样？|weekend|周末|Good morning! It's Monday again.
I took it easy.|我放松了一下。|I took it easy and read a book.|我放松了一下，读了本书。|book|书|Pretty busy. How about yours?
I went for a walk.|我出去散步了。|I went for a walk by the river.|我沿着河边散了步。|river|河流|Did you get outside at all?
It was worth it.|挺值得的。|The hike was long, but it was worth it.|徒步很长，但挺值得。|hike|徒步|Was it worth getting up early?
You should join me.|你也一起来吧。|You should join me next time.|你下次也来吧。|join|加入|I love being outdoors too.

问路与换乘|Getting Around|旅行出行|进阶
I'm looking for ...|我在找……|I'm looking for the museum.|我在找博物馆。|museum|博物馆|You look lost. Where are you going?
Is it within walking distance?|步行能到吗？|Is it within walking distance from here?|从这儿走路能到吗？|distance|距离|It's across town.
Which line should I take?|我该坐哪条线？|Which line should I take downtown?|去市中心该坐哪条线？|downtown|市中心|The subway is faster.
Do I need to transfer?|需要换乘吗？|Do I need to transfer at Central?|我需要在中央站换乘吗？|transfer|换乘|Take the green line first.
Where do I get off?|我在哪儿下车？|Where do I get off for the gallery?|去美术馆该在哪儿下车？|gallery|美术馆|Change to the red line. Anything else?

电话沟通|On the Phone|职场沟通|进阶
This is Alex speaking.|我是亚历克斯。|Hello, this is Alex speaking.|你好，我是亚历克斯。|speaking|说话|Hello, who's calling?
Is Sam available?|萨姆现在方便吗？|Is Sam available for a quick chat?|萨姆方便聊两句吗？|available|有空的|Who would you like to speak to?
Can I leave a message?|我能留个口信吗？|Can I leave a message for Sam?|我可以给萨姆留个口信吗？|message|消息|Sam is in a meeting.
Please call me back.|请给我回电话。|Please call me back before lunch.|请在午餐前给我回电话。|lunch|午餐|Sure, what should I tell Sam?
Thanks for your help.|感谢你的帮助。|Thanks for your help with this issue.|谢谢你帮我处理这个问题。|issue|问题|I'll pass that on right away.

餐厅用餐|Dining Out|日常生活|基础
A table for two, please.|麻烦给我们一张两人桌。|A table for two, please, by the window.|请给我们一张靠窗的双人桌。|table|桌子|Welcome! How many people?
Could we see the menu?|能看一下菜单吗？|Could we see the dessert menu?|能看看甜点菜单吗？|menu|菜单|Here are your seats.
What do you recommend?|你推荐什么？|What do you recommend for lunch?|午餐有什么推荐？|recommend|推荐|Are you ready to order?
I'll have the same.|我也要一样的。|I'll have the same as my friend.|我和朋友点一样的。|same|相同的|Your friend ordered the pasta. And you?
Could we get the bill?|能买单吗？|Could we get the bill, please?|麻烦帮我们结账好吗？|bill|账单|How was the food? Anything else?

委婉地拒绝|Saying No Politely|社交聊天|挑战
I'm afraid I can't.|恐怕我不行。|I'm afraid I can't make it tonight.|恐怕我今晚去不了。|afraid|担心的|Can you make it to dinner?
I've got plans.|我已经有安排了。|I've got plans with my family.|我和家人已经有安排了。|plan|计划|Oh, are you busy?
Can I take a rain check?|能改天再约吗？|Can I take a rain check on dinner?|晚餐可以改天再约吗？|rain|雨|We could wait for you.
Maybe next week.|也许下周吧。|Maybe next week would work better.|也许下周更合适。|week|星期|Sure! When would work better?
I appreciate the invite.|谢谢你的邀请。|I really appreciate the invite, though.|不过真的很谢谢你邀请我。|invite|邀请|I'll save you a seat next time!

项目协商|Negotiating a Timeline|职场沟通|挑战
Let's set priorities.|先排一下优先级吧。|Let's set priorities for this sprint.|先排一下这轮迭代的优先级吧。|priority|优先事项|We have a lot to do. Where do we start?
It's a tight schedule.|时间安排很紧。|It's a tight schedule for a small team.|对小团队来说这个时间表很紧。|schedule|日程表|Can we deliver everything by Friday?
Could we push it back?|能往后推一推吗？|Could we push it back by two days?|能往后推两天吗？|push|推|We might need more time.
That works for me.|我这边没问题。|That works for me if the team agrees.|团队同意的话我没问题。|agree|同意|How about next Tuesday?
I'll keep you posted.|我会随时告诉你进展。|I'll keep you posted on the changes.|有任何变动我会及时告诉你。|change|变动|Please let me know how it goes.

健身房初体验|At the Gym|日常生活|进阶
I'm new here.|我是新来的。|I'm new here and need some advice.|我刚来这里，想听点建议。|advice|建议|Welcome back! Have we met?
Could you show me around?|能带我参观一下吗？|Could you show me around the gym?|能带我参观下健身房吗？|gym|健身房|What would you like to do first?
How does this work?|这个怎么用？|How does this machine work?|这台机器怎么用？|machine|机器|Here are our new machines.
Is this seat taken?|这个位置有人吗？|Excuse me, is this seat taken?|打扰了，这个座位有人坐吗？|seat|座位|You can rest over there.
I'm all set.|我都准备好了。|I'm all set for the class.|我已经准备好上课了。|class|课程|Are you ready for the class?

航班延误|Flight Delays|旅行出行|挑战
What's causing the delay?|是什么原因导致延误？|What's causing the delay this morning?|今天早上的延误是什么原因？|delay|延误|I'm sorry, your flight is delayed.
How long will it be?|要等多久？|How long will it be before we board?|我们还要等多久才能登机？|board|登机|There's a storm nearby.
I have a connection.|我还要转机。|I have a connection in Paris.|我还要在巴黎转机。|connection|转机衔接|It could be another three hours.
Can you rebook me?|能帮我改签吗？|Can you rebook me on the next flight?|能帮我改签到下一班吗？|rebook|重新预订|You'll probably miss the next flight.
Is there an extra charge?|会额外收费吗？|Is there an extra charge for that seat?|那个座位要额外收费吗？|charge|费用|I found a seat on a later flight.`

export const topics = lessons.split('\n\n').map((block,id)=>{
  const [header,...rows] = block.split('\n')
  const [name,en,category,level] = header.split('|')
  const phrases=[], words=[]
  rows.forEach((row,i)=>{
    const [text,cn,example,translation,word,meaning,prompt] = row.split('|')
    const shared={topic:id,example,translation,prompt}
    phrases.push({...shared,id:id+'p'+i,text,cn})
    words.push({...shared,id:id+'w'+i,text:word,cn:meaning,word:true})
  })
  return {id,name,en,category,level,phrases,words}
})
export const items = topics.flatMap(t=>[...t.phrases,...t.words])
export const byId = Object.fromEntries(items.map(item=>[item.id,item]))

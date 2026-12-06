/**
 * Stub data for the first milestone. Every screen reads from here via
 * `src/lib/forum-store.tsx`. A later milestone replaces this module with
 * Netlify Database queries — keep the shapes in sync with `db/schema.ts` then.
 */

export type BoardId = 'essay' | 'material'

export interface User {
  id: string
  name: string
  username: string
  role: 'student' | 'teacher'
  bio: string
  color: string
}

export interface Comment {
  id: string
  authorId: string
  content: string
  createdAt: string
}

export interface Post {
  id: string
  board: BoardId
  category: string
  title: string
  content: string
  tags: string[]
  authorId: string
  createdAt: string
  likedBy: string[]
  comments: Comment[]
  attachment?: { name: string; size: string }
}

export const BOARDS: Record<
  BoardId,
  { name: string; short: string; description: string; categories: string[] }
> = {
  essay: {
    name: '作文分享',
    short: '作文',
    description: '把你的作文贴出来，听听同学们怎么说。',
    categories: ['记叙文', '议论文', '散文', '读后感', '应用文'],
  },
  material: {
    name: '素材积累',
    short: '素材',
    description: '名言、事例、好词好句，一起攒进班级素材库。',
    categories: ['名言警句', '人物事例', '好词好句', '时事热点', '古诗文'],
  },
}

export const USERS: User[] = [
  { id: 'u1', name: '林晓', username: 'linxiao', role: 'student', bio: '喜欢写散文，也喜欢下雨天。', color: 'oklch(0.7 0.12 175)' },
  { id: 'u2', name: '陈一舟', username: 'chenyz', role: 'student', bio: '议论文爱好者，素材收集狂。', color: 'oklch(0.72 0.13 55)' },
  { id: 'u3', name: '王老师', username: 'teacher_wang', role: 'teacher', bio: '语文老师，欢迎大家多写多改。', color: 'oklch(0.62 0.12 260)' },
  { id: 'u4', name: '苏念', username: 'sunian', role: 'student', bio: '读后感写手，书单常更新。', color: 'oklch(0.7 0.13 340)' },
  { id: 'u5', name: '赵子航', username: 'zhaozh', role: 'student', bio: '正在努力把记叙文写得生动一点。', color: 'oklch(0.7 0.12 120)' },
]

export const POSTS: Post[] = [
  {
    id: 'p1',
    board: 'essay',
    category: '散文',
    title: '那条落满梧桐叶的小路',
    content:
      '每到深秋，学校后门那条小路就会铺满梧桐叶。踩上去沙沙作响，像是谁在轻声讲一个很长的故事。\n\n我第一次注意到它，是初一那年的一个傍晚。值日结束得晚，我一个人背着书包往外走，夕阳从叶缝里漏下来，把整条路染成了暖黄色。那一刻我忽然觉得，原来日子也可以这样慢。\n\n后来我常常绕路走这里。考试失利时走，和好朋友吵架时走，拿到第一张奖状时也走。小路什么都不说，只是一年一年地落叶、发芽，再落叶。\n\n我想，所谓成长，大概就是在同一条路上，看见不同的自己。',
    tags: ['校园', '成长', '秋天'],
    authorId: 'u1',
    createdAt: '2026-12-04T09:20:00Z',
    likedBy: ['u2', 'u3', 'u4', 'u5'],
    comments: [
      { id: 'c1', authorId: 'u3', content: '结尾一句点题很好，“同一条路上看见不同的自己”很有韵味。中间三个“走”的排比也用得自然。', createdAt: '2026-12-04T11:02:00Z' },
      { id: 'c2', authorId: 'u4', content: '读完好想去后门走一走！', createdAt: '2026-12-04T12:30:00Z' },
    ],
  },
  {
    id: 'p2',
    board: 'material',
    category: '人物事例',
    title: '张桂梅：用一生点亮大山女孩的梦',
    content:
      '张桂梅创办了全国第一所全免费女子高中——华坪女子高级中学，帮助两千多名大山里的女孩走进大学。她身患多种疾病，仍坚持每天清晨第一个起床、拿着小喇叭催学生起床。\n\n【适用主题】奉献、坚守、教育改变命运、平凡中的伟大\n\n【使用示例】“真正的伟大，不在于站得多高，而在于为多少人托起了天空。张桂梅用病弱之躯，为大山女孩撑起了一条通往远方的路。”',
    tags: ['奉献', '坚守', '教育'],
    authorId: 'u2',
    createdAt: '2026-12-03T14:10:00Z',
    likedBy: ['u1', 'u3', 'u5'],
    comments: [
      { id: 'c3', authorId: 'u5', content: '收藏了，下周的作文正好能用。', createdAt: '2026-12-03T15:00:00Z' },
    ],
  },
  {
    id: 'p3',
    board: 'essay',
    category: '议论文',
    title: '慢下来，也是一种前进',
    content:
      '在这个追求效率的时代，“快”似乎成了唯一的标准。然而我认为，适时地慢下来，同样是一种前进。\n\n慢下来，是为了看清方向。古人云：“磨刀不误砍柴工。”只顾埋头赶路的人，往往会错过路标……\n\n慢下来，是为了沉淀积累。苏轼被贬黄州，在“慢”中写出了《赤壁赋》……\n\n当然，慢不等于懈怠。我们要做的，是在快与慢之间找到属于自己的节奏。',
    tags: ['议论文', '节奏', '思辨'],
    authorId: 'u2',
    createdAt: '2026-12-02T08:45:00Z',
    likedBy: ['u1', 'u3'],
    comments: [
      { id: 'c4', authorId: 'u3', content: '论点明确，分论点层次清楚。建议第三段补充一个现代事例，古今结合会更有说服力。', createdAt: '2026-12-02T10:20:00Z' },
      { id: 'c5', authorId: 'u1', content: '苏轼这个例子用得好！', createdAt: '2026-12-02T13:11:00Z' },
    ],
  },
  {
    id: 'p4',
    board: 'material',
    category: '名言警句',
    title: '关于“坚持”的五句名言',
    content:
      '1. 锲而舍之，朽木不折；锲而不舍，金石可镂。——《荀子·劝学》\n2. 不积跬步，无以至千里。——荀子\n3. 古之立大事者，不惟有超世之才，亦必有坚忍不拔之志。——苏轼\n4. 伟大的作品不是靠力量，而是靠坚持来完成的。——约翰逊\n5. 千磨万击还坚劲，任尔东西南北风。——郑燮',
    tags: ['坚持', '名言'],
    authorId: 'u4',
    createdAt: '2026-12-01T16:30:00Z',
    likedBy: ['u1', 'u2', 'u5'],
    comments: [],
  },
  {
    id: 'p5',
    board: 'essay',
    category: '读后感',
    title: '读《活着》：在苦难里看见温柔',
    content:
      '合上《活着》的最后一页，我久久没有说话。福贵的一生几乎失去了一切，可他依然活着，和一头老牛一起，在田埂上慢慢走。\n\n我曾以为这是一本关于苦难的书，读完才明白，它写的其实是苦难之中依然存在的温柔……',
    tags: ['余华', '读书'],
    authorId: 'u4',
    createdAt: '2026-11-30T19:05:00Z',
    likedBy: ['u3'],
    comments: [
      { id: 'c6', authorId: 'u2', content: '“苦难里看见温柔”这个角度很新颖。', createdAt: '2026-12-01T07:40:00Z' },
    ],
    attachment: { name: '读《活着》-苏念.docx', size: '24 KB' },
  },
  {
    id: 'p6',
    board: 'material',
    category: '好词好句',
    title: '描写冬天的好句积累',
    content:
      '· 雪花像揉碎的月光，轻轻落在窗台上。\n· 北风卷着枯叶，在空荡荡的街道上打着旋儿。\n· 呵出的白气还没散开，就被冷风撕成了碎片。\n· 冬天的阳光是薄的，像一层温吞的蜂蜜。',
    tags: ['景物描写', '冬天'],
    authorId: 'u1',
    createdAt: '2026-11-29T10:00:00Z',
    likedBy: ['u2', 'u4'],
    comments: [],
  },
  {
    id: 'p7',
    board: 'essay',
    category: '记叙文',
    title: '外婆的那碗汤圆',
    content:
      '冬至那天，外婆一早就开始揉面。她的手已经有些抖了，可包出来的汤圆依然圆滚滚的……',
    tags: ['亲情', '冬至'],
    authorId: 'u5',
    createdAt: '2026-11-28T12:00:00Z',
    likedBy: ['u1'],
    comments: [],
  },
  {
    id: 'p8',
    board: 'material',
    category: '时事热点',
    title: '神舟系列与航天精神',
    content:
      '从神舟五号杨利伟首次飞天，到如今中国空间站常态化运营，一代代航天人“特别能吃苦、特别能战斗、特别能攻关、特别能奉献”。\n\n【适用主题】科技强国、追梦、团队协作、坚持创新',
    tags: ['航天', '科技', '家国'],
    authorId: 'u3',
    createdAt: '2026-11-27T09:30:00Z',
    likedBy: ['u1', 'u2', 'u4', 'u5'],
    comments: [],
  },
]

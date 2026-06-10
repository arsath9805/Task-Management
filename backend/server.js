
const express=require('express');
const cors=require('cors');
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
const app=express();
app.use(cors());
app.use(express.json());

const SECRET='taskappsecret';
let users=[];
let tasks=[];

function auth(req,res,next){
 const h=req.headers.authorization;
 if(!h) return res.status(401).json({msg:'No token'});
 try{
   req.user=jwt.verify(h.split(' ')[1],SECRET);
   next();
 }catch(e){res.status(401).json({msg:'Invalid token'});}
}

app.post('/api/register', async(req,res)=>{
 const {username,password}=req.body;
 if(users.find(u=>u.username===username)) return res.status(400).json({msg:'User exists'});
 const hash=await bcrypt.hash(password,10);
 users.push({id:Date.now(),username,password:hash});
 res.json({msg:'Registered'});
});

app.post('/api/login', async(req,res)=>{
 const {username,password}=req.body;
 const user=users.find(u=>u.username===username);
 if(!user || !(await bcrypt.compare(password,user.password)))
   return res.status(400).json({msg:'Invalid credentials'});
 const token=jwt.sign({id:user.id,username:user.username},SECRET);
 res.json({token});
});

app.get('/api/tasks',auth,(req,res)=>{
 res.json(tasks.filter(t=>t.userId===req.user.id));
});

app.post('/api/tasks',auth,(req,res)=>{
 const task={id:Date.now(),userId:req.user.id,...req.body};
 tasks.push(task);
 res.json(task);
});

app.put('/api/tasks/:id',auth,(req,res)=>{
 const i=tasks.findIndex(t=>t.id==req.params.id && t.userId===req.user.id);
 if(i<0) return res.sendStatus(404);
 tasks[i]={...tasks[i],...req.body};
 res.json(tasks[i]);
});

app.delete('/api/tasks/:id',auth,(req,res)=>{
 tasks=tasks.filter(t=>!(t.id==req.params.id && t.userId===req.user.id));
 res.json({msg:'Deleted'});
});

app.listen(5000,()=>console.log('Server running on 5000'));

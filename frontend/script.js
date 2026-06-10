
const API='http://localhost:5000/api';
let token=localStorage.getItem('token');

if(token){document.getElementById('app').style.display='block';loadTasks();}

async function register(){
 const r=await fetch(API+'/register',{method:'POST',headers:{'Content-Type':'application/json'},
 body:JSON.stringify({username:username.value,password:password.value})});
 alert((await r.json()).msg);
}

async function login(){
 const r=await fetch(API+'/login',{method:'POST',headers:{'Content-Type':'application/json'},
 body:JSON.stringify({username:username.value,password:password.value})});
 const d=await r.json();
 token=d.token;
 localStorage.setItem('token',token);
 document.getElementById('app').style.display='block';
 loadTasks();
}

async function loadTasks(){
 const r=await fetch(API+'/tasks',{headers:{Authorization:'Bearer '+token}});
 const tasks=await r.json();
 const ul=document.getElementById('tasks');
 ul.innerHTML='';
 tasks.forEach(t=>{
   const li=document.createElement('li');
   li.innerHTML=`${t.title} (${t.status})
   <span>
   <button onclick="toggleTask(${t.id},'${t.status}')">Toggle</button>
   <button onclick="deleteTask(${t.id})">Delete</button>
   </span>`;
   ul.appendChild(li);
 });
}

async function addTask(){
 await fetch(API+'/tasks',{method:'POST',
 headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
 body:JSON.stringify({title:taskTitle.value,status:taskStatus.value})});
 loadTasks();
}

async function toggleTask(id,status){
 await fetch(API+'/tasks/'+id,{method:'PUT',
 headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
 body:JSON.stringify({status:status==='Pending'?'Completed':'Pending'})});
 loadTasks();
}

async function deleteTask(id){
 await fetch(API+'/tasks/'+id,{method:'DELETE',
 headers:{Authorization:'Bearer '+token}});
 loadTasks();
}

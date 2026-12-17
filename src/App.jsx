import {useState,useEffect} from 'react';
function App() {
  const[isLogin,setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const[email,setEmail] = useState('');
  const[password,setPassword] = useState('');
  const[message,setMessage] = useState('');
  const[token,setToken] = useState(localStorage.getItem('token')||'');
  const[tasks,setTasks] = useState([]);
  const[newTask,setNewTask] = useState('');
  const[noteTitle,setnoteTitle] = useState('');
  const[noteContent,setnoteContent] = useState('');
  const[notemssg,setnoteMssg] = useState('');
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [notes, setNotes] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    const url = isLogin?
    'http://localhost:4000/login':
    'http://localhost:4000/signup';
    const payload = isLogin?
    {email,password}:
    {name,email,password};
    try{
      const res = await fetch(url,{
        method:'POST',
        headers:{'Content-Type' : 'application/json'},
        body:JSON.stringify(payload),
      });
      const data = await res.json();
      if(!res.ok){
        setMessage(data.error || 'Something went wrong');
        return;
      }
      if(isLogin && data.token){
        localStorage.setItem('token',data.token);
        setToken(data.token);
        setMessage('Login successful! JWT Token saved.');
      }else{
        setMessage('Account created! Now switch to Login.');
        setIsLogin(true);
      }
    }catch(err){
      setMessage('Cannot connect to backend server on port 4000');
    }
    
  };
  const fetchTasks = async() =>{
      const res = await fetch('http://localhost:4000/tasks',{
        headers:{Authorization : `Bearer ${token}`},
      });
      const data = await res.json();
      if(res.ok) setTasks(data);
  };
  const fetchNotes = async() =>{
    const res = await fetch('http://localhost:4000/notes',{
      headers:{Authorization : `Bearer ${token}`},
    });
    const data = await res.json();
    if(res.ok) setNotes(data);
  };
  const deleteNote = async (id) => {
  const res = await fetch(`http://localhost:4000/notes/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.ok) fetchNotes();
};
  useEffect(() =>{
    if(token) {fetchTasks();
    fetchNotes();
    }
  },[token]);
  const addTask = async(e) =>{
      e.preventDefault();
      if(!newTask.trim()) return;
      const res = await fetch('http://localhost:4000/tasks',{
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          Authorization:`Bearer ${token}`,
        },
        body:JSON.stringify({title:newTask}),
      });
      if(res.ok){
        setNewTask('');
        fetchTasks();
      }
  };
    const deleteTask = async (id) => {
    const res = await fetch(`http://localhost:4000/tasks/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      fetchTasks();
    }
  };
  const toggleTask = async(task) =>{
    const res = await fetch(`http://localhost:4000/tasks/${task.id}`,{
      method:'PATCH',
      headers:{
        'Content-Type': 'application/json',
        'Authorization':`Bearer ${token}`,
      },
      body:JSON.stringify({completed : !task.completed}),
    });
    if(res.ok){
        fetchTasks();
    }
  };
  const saveNote = async(e) =>{
    e.preventDefault();
    if(!noteTitle.trim() || !noteContent.trim()) return;
    const res = await fetch('http://localhost:4000/notes',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        Authorization:`Bearer ${token}`
      },
      body:JSON.stringify({title:noteTitle,content:noteContent}),
    });
    if(res.ok){
      setnoteContent('');
      setnoteTitle('');
      setnoteMssg("Notes saved to PostgreSQL");
      fetchNotes();
    }

  };
  const askAi = async(e)=>{
    e.preventDefault();
    if(!question.trim()) return;
    setAiAnswer("Thinking...");
    const res = await fetch('http://localhost:4000/ask',{
      method:'POST',
      headers:{
      'Content-Type':'application/json',
        'Authorization':`Bearer ${token}`,
      },
      body:JSON.stringify({question}),

    });
    const data = await res.json();
    setAiAnswer(res.ok?data.answer:data.error||"AI Error");
  };
  if(token){
    return(
      <div style = {{maxWidth:'400px',margin:'40px auto',fontFamily:'sans-serif'}}>
        <div style = {{display:'flex',justifyContent:'space-between'}}>
          <h2>My Tasks</h2>
          <button onClick = {()=>{localStorage.removeItem('token');setToken('');setTasks([]);}}>Logout</button>
        </div>
        <form onSubmit={addTask} style={{display:'flex',gap:'8px',margin:'15px 0'}}>
          <input type="text"
          placeholder='New task...'
          value = {newTask}
          onChange = {(e) => setNewTask(e.target.value)}
          style = {{flex:1,padding:'8px'}} />
          <button type="submit">Add</button>
        </form>
        <ul>
          {tasks.map((task)=>(
            <li key = {task.id}
            style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
               <label style={{ display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}>
                <input
                type = "checkbox"
                checked = {task.completed}
                onChange={() => toggleTask(task)}/>
                <span style = {{textDecoration:task.completed?'line-through':'none'}}>{task.title}</span>
               </label>
               <button onClick = {()=>deleteTask(task.id)}>Delete</button>
        
              </li>
          ))}
        </ul>
        <hr style={{ margin: '24px 0' }} />
        <h3>Save Study Note</h3>
        <form onSubmit = {saveNote} style={{display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
          type = "text"
          placeholder = "Note title(eg. OS Deadlock)"
          value = {noteTitle}
          onChange = {(e)=>{setnoteTitle(e.target.value)}}
          style={{ padding: '8px' }}/>
          <textarea
          placeholder='Paste your content here'
          value = {noteContent}
          onChange={(e) =>{setnoteContent(e.target.value)}}
          rows = {3}
          style = {{padding:'8px'}}/>
          <button type="Submit">Save note </button>
          
        </form>
        {notemssg && <p style = {{color:'green'}}>{notemssg}</p>}
        <ul style={{ listStyle: 'none', padding: 0, marginTop: '12px' }}>
          {notes.map((note) => (
    <li key={note.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
      <span><strong>{note.title}:</strong> {note.content.slice(0, 40)}...</span>
      <button onClick={() => deleteNote(note.id)}>❌</button>
    </li>
  ))}
        </ul>
        <hr style={{ margin: '24px 0' }} />
        <h3>Ask AI From Your Notes (RAG)</h3>
        <form onSubmit = {askAi} style = {{display:'flex',gap:'8px'}}>
        <input
        type = 'text'
        placeholder = "Ask a question from your notes..."
        value = {question}
        onChange={(e)=>setQuestion(e.target.value)}
         style={{ flex: 1, padding: '8px' }} />
         <button type="submit">Ask AI</button>
         </form>
         {aiAnswer && (
          <div style={{ marginTop: '12px', padding: '10px', background: '#f3f4f6', borderRadius: '6px' }}>
            <strong>AI Answer:</strong> {aiAnswer}
          </div>
        )}
      </div>
    );
  }
  return(
    <div style = {{maxWidth:'350px',margin:'50px auto',
      fontFamily:'sans-serif'
    }}>
      <h2>{isLogin?'Login':'Sign Up'}</h2>
      <form onSubmit = {handleSubmit} style = {{display:'flex',
        flexDirection:'column',gap:'10px'
      }}>
        {!isLogin && (
          <input
           type = "text"
          placeholder = "Name"
          value = {name}
          onChange = {(e) => setName(e.target.value)}
          required />
        )}
        <input
        type="email"
        placeholder="Email"
        value ={email}
        onChange = {(e) => setEmail(e.target.value)}
        required />
        <input
        type = "password"
        placeholder = "Password"
        value = {password}
        onChange = {(e) => setPassword(e.target.value)}
        required />
        <button type = "submit">{isLogin?'Login':'Create Account'}</button> 
      </form>
      <p style = {{color:'green'}}>{message}</p>
      <button onClick = {() => setIsLogin(!isLogin)}>
        {isLogin?'Need an account?Sign Up':'Already have an account? Login'}
      </button>
    </div>
  );
}
export default App;
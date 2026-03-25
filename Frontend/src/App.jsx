import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import './App.css';

function Signup() {
  const navigate = useNavigate();
  const [data, setData] = useState({ name: '', email: '', pass: '' });

  const handleSignup = () => {
    if (!data.name.trim() || !data.email.trim() || !data.pass.trim()) {
      return alert("Fill all fields!");
    }

    const existingUser = localStorage.getItem(`account_${data.email}`);
    if (existingUser) {
      alert("This email is already registered!");
      navigate('/login');
      return;
    }

    localStorage.setItem(`account_${data.email}`, JSON.stringify(data));
    alert("Account created!");
    navigate('/login');
  };

  return (
    <div className="card">
      <h2>SIGNUP</h2>
      <input placeholder="Name" onChange={e => setData({...data, name: e.target.value})} />
      <input placeholder="Email" onChange={e => setData({...data, email: e.target.value})} />
      <input type="password" placeholder="Password" onChange={e => setData({...data, pass: e.target.value})} />
      <button className="main-btn" onClick={handleSignup}>CREATE</button>
      <Link to="/login" className="switch-link">Go to Login</Link>
    </div>
  );
}

function Login({ setUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const handleLogin = () => {
    const savedAccount = localStorage.getItem(`account_${email}`);

    if (!savedAccount) {
      alert("Account not created! Please signup first.");
      navigate('/'); 
      return;
    }

    const accountData = JSON.parse(savedAccount);
    if (accountData.pass === pass) {
      localStorage.setItem('currentUser', email);
      setUser(email);
      navigate('/todo');
    } else {
      alert("Invalid password!");
    }
  };

  return (
    <div className="card">
      <h2>LOGIN</h2>
      <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" onChange={e => setPass(e.target.value)} />
      <button className="main-btn" onClick={handleLogin}>ENTER</button>
      <Link to="/" className="switch-link">No account? Signup</Link>
    </div>
  );
}

function TodoList({ user, setUser }) {
  const [text, setText] = useState('');
  const [editId, setEditId] = useState(null);
  const storageKey = `todos_${user}`;
  const [list, setList] = useState(() => JSON.parse(localStorage.getItem(storageKey)) || []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(list));
  }, [list, storageKey]);

  const save = () => {
    if (!text.trim()) return alert("Empty!");
    if (editId) {
      setList(list.map(t => t.id === editId ? { ...t, text } : t));
      setEditId(null);
    } else {
      setList([...list, { id: Date.now(), text }]);
    }
    setText('');
  };

  return (
    <div className="card">
      <h2>DEOLA</h2>
      <div style={{ display: 'flex', gap: '5px' }}>
        <input value={text} placeholder="Task..." onChange={e => setText(e.target.value)} />
        <button className="main-btn" style={{ width: '80px' }} onClick={save}>
          {editId ? 'SAVE' : 'ADD'}
        </button>
      </div>
      {list.map((item, index) => (
        <div key={item.id} className="todo-item">
          <span>{index + 1}. {item.text}</span>
          <div className="action-btns">
            <button className="edit-btn" onClick={() => { setEditId(item.id); setText(item.text); }}>Edit</button>
            <button className="del-btn" onClick={() => setList(list.filter(t => t.id !== item.id))}>Del</button>
          </div>
        </div>
      ))}
      <button className="logout-link" onClick={() => { localStorage.removeItem('currentUser'); setUser(null); }}>Logout</button>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('currentUser'));

  return (
    <Router>
      <div className="container">
        <Routes>
          <Route path="/" element={user ? <Navigate to="/todo" /> : <Signup />} />
          <Route path="/login" element={user ? <Navigate to="/todo" /> : <Login setUser={setUser} />} />
          <Route path="/todo" element={user ? <TodoList user={user} setUser={setUser} /> : <Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}
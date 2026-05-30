import api from '../api/axios';
import { useState } from 'react';
import { useNavigate} from 'react-router-dom'



export default function RegisterPage() {

    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigator = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            var res = api.post('/Auth/register', { userName: userName, userEmail: userEmail, password: password });
            alert(res.data.message);
            navigator('/login');
        }
        catch(err) {
            alert('Registration fail! ' + err.message);
        }
    }

    return (
        <div className="d-flex justify-content-center align-items-center vh-100">
            <form className="p-4 border rounded bg-light shadow" 
                onSubmit={handleSubmit}>
                <h3 className="mb-3 text-center">New User Registration</h3>
                <div className="mb-3">
                    <label className="form-label">UserName</label>
                    <input className="form-control"
                        type='text' value={userName} required
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder='UserName' />
                </div>
                <div>
                    <label className="form-label">Email</label>
                    <input className="form-control"
                        type='text' value={userEmail} required
                        onChange={(e) => setUserEmail(e.target.value)}
                        placeholder='Email' />
                </div>
                <div>
                    <label className="form-label">Password</label>
                    <input className="form-control"
                        type="password" required
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder='Password' />
                    {(password.length < 8) ? <span Style="font-color:red">Pasword length should be of minimum 8.</span> : <span></span>}

                </div>
                <button type="submit" className="btn btn-primary w-100">Submit</button>
            </form>
        </div>
    
    )


}
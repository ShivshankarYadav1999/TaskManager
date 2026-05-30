import api from '../api/axios';
import { jwtDecode } from 'jwt-decode';
import {useState} from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';


export default function LogInPage(){
    const [userName, setuserName] = useState('');
    const [password, setPassword] = useState('');
    const navigator = useNavigate();

    async function handleSubmit(e){
        e.preventDefault();
        try{
            const res = await api.post('/Auth/login',{ username:userName, password:password});
            Cookies.set('token', res.data.token);
            var decoded = jwtDecode(res.data.token);
            var Role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
            Cookies.set('username', userName);
            Cookies.set('userrole', Role);
            navigator('/tasks');
        }catch (err){
            alert('Login failed. ',err.message);
        }
    }

    return(
        <div className="d-flex justify-content-center align-items-center vh-100">
            <form className="p-4 border rounded bg-light shadow" 
                    style={{ minWidth: "300px" }} 
                    onSubmit={handleSubmit}>
                <h3 className="mb-3 text-center">Log In</h3>
                <div className="mb-3">
                    <label className="form-label">Username</label>
                    <input  className='form-control'
                        value={userName}
                        onChange={(e)=>setuserName(e.target.value)}
                        placeholder='Username'/>
                </div>
                <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input type="password" className="form-control"
                        value={password}
                        onChange={(e)=>setPassword(e.target.value)}
                        placeholder='Password'/>
                </div>
                <button 
                    type="submit" 
                    className="btn btn-primary w-100">
                Submit
                </button>
                <span><a href="/register"> New user Registration</a></span>
            </form>
        </div>
    )
}
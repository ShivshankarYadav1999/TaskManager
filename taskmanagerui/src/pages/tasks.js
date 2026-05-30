import {useState,useEffect} from 'react';
import api from '../api/axios';
import TaskComponent from '../components/taskcomponent';


export default function TaskPage(){
    const [tasks,settasks] = useState([]);
    const [loading, setloading] = useState(true);

    useEffect(()=>{
        api.get('/TasksManager')
            .then((res)=>{
                settasks(res.data);
                setloading(false);
            })
            .catch((err)=>{
                alert('Failed to fetch tasks. ',err.message);
                setloading(false);
            });
    },[]);

    return (
        <main className="app-shell">
            <TaskComponent tasksfromProps={tasks} loading={loading}/>
        </main>
    );
}

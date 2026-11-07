import EnterHours from './EnterHours';
import CreateAccount from './CreateAccount'
import Login from './login';
import './App.css'


function App() {
  return (
    <div>
      <main>
        <CreateAccount />
        <Login />
        <EnterHours />
      </main>
    </div>
  );
}

export default App;
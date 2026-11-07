import EnterHours from './EnterHours';
import CreateAccount from './CreateAccount'
import Login from './Login';
import './App.css'


function App() {
  return (
    <div>
      <main>
        <CreateAccount />
      </main>
    </div>
    <div>
      <main>
        <Login />
      </main>
    </div>
    <div>
      <main>
        <EnterHours />
      </main>
    </div>
  );
}

export default App;
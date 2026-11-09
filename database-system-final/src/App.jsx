import EnterHours from './EnterHours';
import CreateAccount from './CreateAccount'
import Login from './Login';
import MainPage from './MainPage'
import './App.css'


function App() {
  return (
    <div>
      <main>
        <MainPage />
        <CreateAccount />
        <Login />
        <EnterHours />
      </main>
    </div>
  );
}

export default App;
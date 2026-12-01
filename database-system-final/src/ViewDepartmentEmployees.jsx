import './ViewDepartmentEmployees.css'

export default function ViewDepartmentEmployees({UserID}){
    function inputTable(){
        
    }

    return (
        <div className="topDiv">
            <div className="dashbaordLayout">
                <header className="appHeader">
                    <div className="menuIcon">☰</div>
                    <h1 className="appTitle">(C)Lock-In</h1>
                    <div className="userInfoHeader">
                        <p>{UserID?.firstName || 'First Name'}</p>
                        <p>{UserID?.lastName || 'Last Name'}</p>
                        <p>{UserID?.department || 'Department'}</p>
                        <p className="realTime">Real Time</p>
                    </div>
                </header>

                <div className="tableDiv">
                    <table className="employeeTable">
                        <tr>
                            <th><u>First Name</u></th>
                            <th><u>Last Name</u></th>
                            <th><u>Hourly Rate</u></th>
                        </tr>
                        <tr>
                            <td>First Name</td>
                            <td>Last Name</td>
                            <td>Hourly Rate</td>
                            <button className="editButton">Edit</button>
                        </tr>
                        <tr>
                            <td>First Name</td>
                            <td>Last Name</td>
                            <td>Hourly Rate</td>
                            <button className="editButton">Edit</button>
                        </tr>
                    </table>
                </div>
            </div>
        </div>
    )
}
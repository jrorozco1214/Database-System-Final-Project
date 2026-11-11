import './HourApproval.css';

export default function HourApproval({UserID}) {
    return (
        <div className="topDiv">
            <div className="dashboardLayout">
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
            </div>

            <div className="tableDiv">
                <table className="hourApprovalTable">
                    <tr>
                        <th><u>Name</u></th>
                        <th><u>Type</u></th>
                        <th><u>Total</u></th>
                    </tr>
                    <tr>
                        <td>Name</td>
                        <td>Type</td>
                        <td>Total</td>
                        <button className="approveButton">Approve</button>
                        <button className="declineButton">Decline</button>
                    </tr>
                    <tr>
                        <td>Name</td>
                        <td>Type</td>
                        <td>Total</td>
                        <button className="approveButton">Approve</button>
                        <button className="declineButton">Decline</button>
                    </tr>
                </table>
            </div>
        </div>
    )
}
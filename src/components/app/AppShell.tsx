import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell() {
    return(
        <div style={{display:"grid", gridTemplateColumns:"280px 1fr", minHeight:"100vh"}}>
            <Sidebar />
            <div style={{display:"grid", gridTemplateRows:"64px 1fr"}}>
                <Topbar />
                <main style={{ padding: 18}}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
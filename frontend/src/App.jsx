
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Auth from "./Pages/Auth";
import Navbar from "./Components/Navbar";
import Events from "./Pages/Events";
import CreateEvent from "./Pages/CreateEvent";
import MyBookings from "./Pages/MyBookings";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Auth />} />

                <Route
                    path="/events"
                    element={
                        <>
                            <Navbar />
                            <Events />
                        </>
                    }
                />

                <Route
                    path="/admin/create-event"
                    element={
                        <>
                            <Navbar />
                            <CreateEvent />
                        </>
                    }
                />

                <Route
                    path="/my-bookings"
                    element={
                        <>
                            <Navbar />
                            <MyBookings />
                        </>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;





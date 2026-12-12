import { createBrowserRouter } from "react-router"
import { AppLayout, PublicOnly, RequireAuth, RequireOrganiser, StartRedirect } from "./routes/guards"
import { EditProfile } from "./routes/EditProfile"
import { Landing } from "./routes/Landing"
import { Login } from "./routes/Login"
import { NotBuilt, NotFound } from "./routes/NotBuilt"
import { Organise } from "./routes/Organise"
import { PostRole } from "./routes/PostRole"
import { Profile } from "./routes/Profile"
import { Register } from "./routes/Register"
import { Welcome } from "./routes/Welcome"

export const router = createBrowserRouter([
  {
    element: <PublicOnly />,
    children: [
      { path: "/", element: <Landing /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },
  { path: "/forgot-password", element: <NotBuilt title="Forgot password" story="AUTH-3" /> },
  { path: "/privacy", element: <NotBuilt title="Privacy" story="DAT-1" /> },
  { path: "/contact", element: <NotBuilt title="Contact" story="ORG-3" /> },
  {
    element: <RequireAuth />,
    children: [
      { path: "/start", element: <StartRedirect /> },
      { path: "/welcome", element: <Welcome /> },
      {
        element: <AppLayout pushed />,
        children: [
          { path: "/profile/edit", element: <EditProfile /> },
          {
            element: <RequireOrganiser />,
            children: [{ path: "/organise/new", element: <PostRole /> }],
          },
        ],
      },
      {
        element: <AppLayout />,
        children: [
          { path: "/home", element: <NotBuilt title="Home" story="OPP-1" /> },
          { path: "/opportunities", element: <NotBuilt title="Opportunities" story="OPP-2" /> },
          { path: "/impact", element: <NotBuilt title="Your impact" story="IMP-1" /> },
          { path: "/profile", element: <Profile /> },
          { path: "/settings", element: <NotBuilt title="Settings" story="NOT-4, DAT-1" /> },
          {
            element: <RequireOrganiser />,
            children: [
              { path: "/organise", element: <Organise /> },
              { path: "/organise/whos-free", element: <NotBuilt title="Who's free?" story="ROS-1" /> },
              { path: "/organise/team", element: <NotBuilt title="Team and data" story="DAT-5" /> },
              { path: "/organise/attendance", element: <NotBuilt title="Attendance" story="STA-2" /> },
              { path: "/organise/:id", element: <NotBuilt title="Manage opportunity" story="ADM-4" /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFound /> },
])

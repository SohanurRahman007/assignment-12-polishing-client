import React, { useContext, useState, Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Link, NavLink } from "react-router-dom";
import { FaBars, FaTimes, FaUserCircle } from "react-icons/fa";
import Swal from "sweetalert2";
import logo from "/logo-fitness.png";
import { AuthContext } from "../../../providers/AuthProvider";

const Navbar = () => {
  const { user, logOut } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#E86100",
      cancelButtonColor: "#4F7942",
      confirmButtonText: "Yes, Logout!",
    });

    if (result.isConfirmed) {
      try {
        await logOut();
        Swal.fire("Logged out!", "You have been logged out.", "success");
      } catch (error) {
        Swal.fire("Error!", "Logout failed.", "error");
        console.log(error);
      }
    }
  };

  const navItems = (
    <>
      {[
        { to: "/", label: "Home" },
        { to: "/trainers", label: "All Trainers" },
        { to: "/classes", label: "All Classes" },
        { to: "/forums", label: "Community" },
      ].map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            isActive
              ? "text-primary font-semibold underline underline-offset-4"
              : "hover:text-primary transition duration-200"
          }
        >
          {label}
        </NavLink>
      ))}

      {user && (
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive
              ? "text-primary font-semibold underline underline-offset-4"
              : "hover:text-primary transition duration-200"
          }
        >
          Dashboard
        </NavLink>
      )}
    </>
  );

  return (
    <>
      <nav className="bg-base-100 sticky top-0 z-50 shadow-sm w-full">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Logo" className="w-10 h-10 rounded-sm" />
            <span className="text-xl font-bold text-base-content">
              Fit<span className="text-primary">Core</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex gap-6 text-base-content font-medium">
            {navItems}
          </ul>

          {/* Desktop Right Side */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div
                  title={user.displayName}
                  className="w-10 h-10 rounded-full overflow-hidden border border-primary"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt="User"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FaUserCircle className="text-2xl text-base-content" />
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="btn btn-sm bg-primary text-white hover:bg-primary/90"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link
                  to="/login"
                  className="hover:text-primary transition duration-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="hover:text-primary transition duration-200"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsOpen(true)}
            className="md:hidden text-2xl"
          >
            <FaBars />
          </button>
        </div>
      </nav>

      {/* ===== Mobile Drawer ===== */}
      <Transition appear show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50 md:hidden"
          onClose={() => setIsOpen(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-x-full"
            enterTo="opacity-100 translate-x-0"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-x-0"
            leaveTo="opacity-0 translate-x-full"
          >
            <div className="fixed inset-0 flex z-50">
              <div
                className="fixed inset-0 bg-black/40"
                onClick={() => setIsOpen(false)}
              ></div>

              <div className="relative bg-base-100 w-64 p-6 shadow-lg z-50">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Menu</h2>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-xl text-red-500"
                  >
                    <FaTimes />
                  </button>
                </div>

                <nav className="flex flex-col gap-4 text-base-content font-medium">
                  {navItems}
                  <hr />
                  {user ? (
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        handleLogout();
                      }}
                      className="btn bg-primary text-white hover:bg-primary/90 mt-2"
                    >
                      Logout
                    </button>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setIsOpen(false)}
                        className="hover:text-primary"
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setIsOpen(false)}
                        className="hover:text-primary"
                      >
                        Register
                      </Link>
                    </>
                  )}
                </nav>
              </div>
            </div>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
};

export default Navbar;

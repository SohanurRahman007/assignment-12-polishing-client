import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { TbFidgetSpinner } from "react-icons/tb";
import { toast } from "react-hot-toast";
// import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure"; // Your custom axios with JWT interceptors
import axios from "axios"; // For imgbb image upload
import { useState } from "react";

const SignUp = () => {
  const navigate = useNavigate();
  const { createUser, updateUserProfile, signInWithGoogle } = useAuth();
  const axiosSecure = useAxiosSecure(); // Your secured axios instance
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const imageUploadApiKey = import.meta.env.VITE_IMGBB_API;

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { name, email, password, image } = data;

      // Upload image to imgbb via plain axios (external service)
      const formData = new FormData();
      formData.append("image", image[0]);

      const imgRes = await axios.post(
        `https://api.imgbb.com/1/upload?key=${imageUploadApiKey}`,
        formData
      );

      const photoURL = imgRes.data.data.display_url;

      // Create Firebase user
      await createUser(email, password);

      // Update Firebase user profile with name and photo
      await updateUserProfile(name, photoURL);

      // Save user info in your backend via secured axios (includes JWT in header)
      await axiosSecure.post("/api/register", {
        name,
        email,
        photoURL,
        role: "member",
      });

      toast.success("Registration Successful");
      navigate("/");
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message || err.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const result = await signInWithGoogle();
      const { displayName, email, photoURL } = result.user;

      // Save Google user info to backend with secured axios
      await axiosSecure.post("/api/register", {
        name: displayName,
        email,
        photoURL,
        role: "member",
      });

      toast.success("Google Signup Successful");
      navigate("/");
    } catch (err) {
      toast.error(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-base-200 px-4">
      <div className="w-full max-w-md p-8 space-y-6 rounded-lg bg-base-100 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-lime-600">Sign Up</h1>
          <p className="text-sm text-gray-600">Welcome to FitCore</p>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          {/* Name */}
          <div>
            <label
              className="block mb-1 font-medium text-gray-700"
              htmlFor="name"
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              {...register("name", { required: "Name is required" })}
              className={`w-full px-3 py-2 border rounded-md bg-gray-100 text-gray-900 focus:outline-none focus:ring-2 focus:ring-lime-500 ${
                errors.name ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.name && (
              <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label
              className="block mb-1 font-medium text-gray-700"
              htmlFor="image"
            >
              Profile Photo
            </label>
            <input
              id="image"
              type="file"
              accept="image/*"
              {...register("image", { required: "Photo is required" })}
              className={`w-full cursor-pointer bg-gray-100 border rounded-md ${
                errors.image ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.image && (
              <p className="text-red-600 text-sm mt-1">
                {errors.image.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              className="block mb-1 font-medium text-gray-700"
              htmlFor="email"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: "Invalid email address",
                },
              })}
              className={`w-full px-3 py-2 border rounded-md bg-gray-100 text-gray-900 focus:outline-none focus:ring-2 focus:ring-lime-500 ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.email && (
              <p className="text-red-600 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              className="block mb-1 font-medium text-gray-700"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 6, message: "Minimum 6 characters" },
              })}
              className={`w-full px-3 py-2 border rounded-md bg-gray-100 text-gray-900 focus:outline-none focus:ring-2 focus:ring-lime-500 ${
                errors.password ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.password && (
              <p className="text-red-600 text-sm mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 rounded-md bg-lime-600 text-white font-semibold hover:bg-lime-700 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? (
              <TbFidgetSpinner className="animate-spin m-auto" />
            ) : (
              "Continue"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center space-x-2 my-6">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="text-gray-500">Or sign up with social accounts</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>

        {/* Google Sign In */}
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-3 border border-lime-600 text-lime-600 rounded-md font-semibold flex items-center justify-center gap-2 hover:bg-lime-600 hover:text-white disabled:opacity-60"
        >
          <FcGoogle size={24} />
          Continue with Google
        </button>

        {/* Login link */}
        <p className="text-center text-gray-600 mt-4">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-lime-600 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;

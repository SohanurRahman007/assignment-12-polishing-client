import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { TbFidgetSpinner } from "react-icons/tb";
import { toast } from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import axios from "axios";

const SignUp = () => {
  const navigate = useNavigate();
  const { createUser, updateUserProfile, signInWithGoogle, loading } =
    useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const imageUploadApiKey = "YOUR_IMGBB_API_KEY"; // Replace with your key

  const onSubmit = async (data) => {
    const { name, email, password, image } = data;

    try {
      // Upload image to imgbb
      const formData = new FormData();
      formData.append("image", image[0]);

      const imgRes = await axios.post(
        `https://api.imgbb.com/1/upload?key=${imageUploadApiKey}`,
        formData
      );

      const photoURL = imgRes.data.data.display_url;

      // Create Firebase user
      await createUser(email, password);

      // Update profile
      await updateUserProfile(name, photoURL);

      // Save to MongoDB
      await axios.post("https://your-backend.com/users", {
        name,
        email,
        photoURL,
        role: "member",
      });

      toast.success("Registration Successful");
      navigate("/");
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithGoogle();
      const { displayName, email, photoURL } = result.user;

      // Save to MongoDB
      await axios.post("https://your-backend.com/users", {
        name: displayName,
        email,
        photoURL,
        role: "member",
      });

      toast.success("Google Signup Successful");
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-base-200 px-4">
      <div className="w-full max-w-md p-8 space-y-6 rounded-lg bg-base-100 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary">Sign Up</h1>
          <p className="text-sm text-base-content/70">Welcome to FitCore</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-3">
            {/* Name */}
            <div>
              <label className="block mb-1 text-base-content font-medium">
                Name
              </label>
              <input
                {...register("name", { required: "Name is required" })}
                type="text"
                className="w-full px-3 py-2 border rounded-md bg-gray-200 text-gray-900"
              />
              {errors.name && (
                <p className="text-red-500 text-sm">{errors.name.message}</p>
              )}
            </div>

            {/* Image Upload */}
            <div>
              <label className="block mb-1 text-base-content font-medium">
                Profile Photo
              </label>
              <input
                type="file"
                accept="image/*"
                {...register("image", { required: "Photo is required" })}
                className="bg-gray-200 w-full cursor-pointer"
              />
              {errors.image && (
                <p className="text-red-500 text-sm">{errors.image.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block mb-1 text-base-content font-medium">
                Email address
              </label>
              <input
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Invalid email address",
                  },
                })}
                type="email"
                className="w-full px-3 py-2 border rounded-md bg-gray-200 text-gray-900"
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block mb-1 text-base-content font-medium">
                Password
              </label>
              <input
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Minimum 6 characters" },
                })}
                type="password"
                className="w-full px-3 py-2 border rounded-md bg-gray-200 text-gray-900"
              />
              {errors.password && (
                <p className="text-red-500 text-sm">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full">
            {loading ? (
              <TbFidgetSpinner className="animate-spin m-auto" />
            ) : (
              "Continue"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center space-x-1">
          <div className="flex-1 h-px bg-gray-300"></div>
          <p className="px-3 text-sm text-gray-500">
            Signup with social accounts
          </p>
          <div className="flex-1 h-px bg-gray-300"></div>
        </div>

        {/* Google Signup */}
        <div
          onClick={handleGoogleSignIn}
          className="btn btn-outline w-full flex justify-center items-center gap-2"
        >
          <FcGoogle size={28} />
          <p>Continue with Google</p>
        </div>

        {/* Login link */}
        <p className="text-sm text-center text-gray-500">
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

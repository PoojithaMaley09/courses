'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Icon } from '@/components/Icons';
import { useToast } from '@/components/ui/ToastProvider';

interface ProfileFormData {
  name: string;
  email: string;
  institution: string;
  major: string;
  location: string;
  graduation_year: string;
  phone: string;
  bio: string;
}

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPhone = (phone: string): boolean => {
  if (!phone) return true; // Optional field
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

const isValidYear = (year: string): boolean => {
  if (!year) return true; // Optional field
  const yearNum = parseInt(year);
  const currentYear = new Date().getFullYear();
  return yearNum >= currentYear && yearNum <= currentYear + 10;
};

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const { showToast } = useToast();
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    email: '',
    institution: '',
    major: '',
    location: '',
    graduation_year: '',
    phone: '',
    bio: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setFormData({
        name: session.user.name || '',
        email: session.user.email || '',
        institution: session.user.profile?.institution || '',
        major: session.user.profile?.major || '',
        location: session.user.profile?.location || '',
        graduation_year: session.user.profile?.graduation_year || '',
        phone: session.user.profile?.phone || '',
        bio: session.user.profile?.bio || '',
      });
    }
  }, [session]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!isValidEmail(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (formData.phone && !isValidPhone(formData.phone)) {
      newErrors.phone = 'Invalid phone number (minimum 10 digits)';
    }
    if (formData.graduation_year && !isValidYear(formData.graduation_year)) {
      newErrors.graduation_year = `Graduation year must be between ${new Date().getFullYear()} and ${new Date().getFullYear() + 10}`;
    }
    if (formData.bio.length > 500) {
      newErrors.bio = 'Bio must be less than 500 characters';
    }
    if (formData.institution.length > 100) {
      newErrors.institution = 'Institution name must be less than 100 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSuccess(true);
        showToast('Profile updated successfully', 'success');
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setErrors({ submit: 'Failed to update profile' });
        showToast('Failed to update profile', 'error');
      }
    } catch {
      setErrors({ submit: 'An error occurred while updating profile' });
      showToast('An error occurred while updating profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center">
        <div className="text-sm text-gray-500">Loading profile...</div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center px-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center max-w-md">
          <h1 className="text-2xl font-bold mb-2">Sign in required</h1>
          <p className="text-gray-500 text-sm mb-4">Sign in to edit your profile.</p>
          <Link href="/auth/signin" className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg font-medium">
            <Icon.User className="w-4 h-4" /> Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-6 py-6">
          <Link href="/dashboard" className="text-gray-500 hover:text-gray-900 text-sm mb-2 inline-flex items-center gap-1.5">
            <Icon.ChevronLeft className="w-3 h-3" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Icon.User className="w-7 h-7 text-blue-600" /> Edit Profile
          </h1>
          <p className="text-gray-500 mt-2">Update your personal and academic details</p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-6 py-12">
        {success && (
          <div className="mb-6 bg-green-950/40 border border-emerald-200 rounded-lg p-4 text-sm text-green-200">
            ✓ Profile updated successfully!
          </div>
        )}

        {errors.submit && (
          <div className="mb-6 bg-red-950/40 border border-red-200 rounded-lg p-4 text-sm text-red-200">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-8 space-y-6">
          {/* Basic Information */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon.User className="w-4 h-4 text-blue-600" /> Basic Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={`w-full bg-gray-100 border ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500`}
                />
                {errors.name && <p className="text-red-600 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className={`w-full bg-gray-100 border ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500`}
                />
                {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
              </div>
            </div>
          </section>

          {/* Academic Information */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon.BookOpen className="w-4 h-4 text-purple-600" /> Academic Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">University / Institution</label>
                <input
                  type="text"
                  name="institution"
                  value={formData.institution}
                  onChange={handleChange}
                  placeholder="Stanford University"
                  className={`w-full bg-gray-100 border ${
                    errors.institution ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500`}
                />
                {errors.institution && <p className="text-red-600 text-xs mt-1">{errors.institution}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Major / Field of Study</label>
                <input
                  type="text"
                  name="major"
                  value={formData.major}
                  onChange={handleChange}
                  placeholder="Computer Science"
                  className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expected Graduation Year</label>
                <input
                  type="number"
                  name="graduation_year"
                  value={formData.graduation_year}
                  onChange={handleChange}
                  placeholder={String(new Date().getFullYear() + 1)}
                  min={new Date().getFullYear()}
                  max={new Date().getFullYear() + 10}
                  className={`w-full bg-gray-100 border ${
                    errors.graduation_year ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500`}
                />
                {errors.graduation_year && <p className="text-red-600 text-xs mt-1">{errors.graduation_year}</p>}
              </div>
            </div>
          </section>

          {/* Personal Details */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Icon.MapMarker className="w-4 h-4 text-emerald-600" /> Personal Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="San Francisco, CA"
                  className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 123-4567"
                  className={`w-full bg-gray-100 border ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500`}
                />
                {errors.phone && <p className="text-red-600 text-xs mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  maxLength={500}
                  className={`w-full bg-gray-100 border ${
                    errors.bio ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg px-4 py-2 text-gray-900 placeholder-zinc-500 focus:outline-none focus:border-blue-500 resize-none`}
                />
                <p className="text-gray-400 text-xs mt-1">{formData.bio.length}/500 characters</p>
                {errors.bio && <p className="text-red-600 text-xs mt-1">{errors.bio}</p>}
              </div>
            </div>
          </section>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-gray-900 rounded-lg py-2 font-medium transition-colors"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <Link
              href="/dashboard"
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg py-2 font-medium text-center transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}

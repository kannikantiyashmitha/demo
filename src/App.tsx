/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { AiPlannerPage, AiRecommendPage } from './pages/AiPages';
import { AuthPages } from './pages/AuthPages';
import {
  AboutContactPage,
  BookingsPage,
  NotificationsPage,
  ProfilePage,
  ReviewsComplaintsPage,
} from './pages/BookingsAndActivityPages';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { LandingPage } from './pages/LandingPage';
import { ProviderDashboard } from './pages/ProviderDashboard';
import { RentalModulePage } from './pages/RentalModulePage';
import { ResourceDetailsPage } from './pages/ResourceDetailsPage';
import { SharedRentalPage } from './pages/SharedRentalPage';

const AppRouter: React.FC = () => {
  const { page } = usePlatform();

  const renderPage = () => {
    switch (page) {
      case 'landing':
        return <LandingPage />;
      case 'auth-farmer':
        return <AuthPages mode="farmer" />;
      case 'auth-provider':
        return <AuthPages mode="provider" />;
      case 'farmer-dashboard':
        return <FarmerDashboard />;
      case 'provider-dashboard':
        return <ProviderDashboard />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      case 'rental-machinery':
        return <RentalModulePage category="machinery" />;
      case 'rental-labour':
        return <RentalModulePage category="labour" />;
      case 'rental-storage':
        return <RentalModulePage category="storage" />;
      case 'rental-transport':
        return <RentalModulePage category="transport" />;
      case 'resource-details':
        return <ResourceDetailsPage />;
      case 'shared-rental':
        return <SharedRentalPage />;
      case 'ai-recommend':
        return <AiRecommendPage />;
      case 'ai-planner':
        return <AiPlannerPage />;
      case 'bookings':
        return <BookingsPage historyOnly={false} />;
      case 'booking-history':
        return <BookingsPage historyOnly={true} />;
      case 'profile':
        return <ProfilePage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'reviews-complaints':
        return <ReviewsComplaintsPage />;
      case 'about-contact':
        return <AboutContactPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7] text-[#111C14]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <PlatformProvider>
        <AppRouter />
      </PlatformProvider>
    </ErrorBoundary>
  );
}

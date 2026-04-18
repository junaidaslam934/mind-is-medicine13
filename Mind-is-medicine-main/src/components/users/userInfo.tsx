"use client";

import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  TableBody,
  TableCell,
  TableRow
} from "@/components/ui/table";
import Pagination from "../common/pagination"

import {
  Search, Filter, MoreVertical, Edit3, Trash2, Eye,
  ChevronDown, ChevronUp, Users, Calendar, Mail, UserCheck
} from 'lucide-react';

import { useRouter } from 'next/navigation';

import {userData,SortConfig} from "../../utils/Userinfo";
import FirebaseUserService from "@/services/firebaseUserService";
import { IAppUser } from "@/types/appUser";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import ActionMenuItem from "@/components/common/ActionMenuItem";
import ICONS from '@/assets/icons';

const UserTable = () =>  {

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' });
  const [filterType, setFilterType] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(8);
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const [users, setUsers] = useState<IAppUser[]>([]);
  const [allUsers, setAllUsers] = useState<IAppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);


// Fetch all users from Firestore 'users' collection
const fetchUsers = async () => {
  try {
    setLoading(true);
    setError(null);
    // Fetch all users at once for client-side pagination
    const { success, data, total } = await FirebaseUserService.getAllUsers(1000); // Get a large batch
    if (success) {
      setAllUsers(data);
      setTotalUsers(total);
    } else {
      setAllUsers([]);
      setTotalUsers(0);
    }
  } catch (err) {
    setError('Failed to fetch users');
    console.error('Error fetching users:', err);
  } finally {
    setLoading(false);
  }
};

// Fetch users on component mount only
useEffect(() => {
  fetchUsers();
}, []);

// Reset to page 1 when search term or filter changes
useEffect(() => {
  setCurrentPage(1);
}, [searchTerm, filterType]);

// Transform API data to match the expected format
const transformedUserData = allUsers.map((user, index) => {
  // Safely handle date conversion
  let joinDate = 'N/A';
  try {
    if (user.createdAt) {
      const date = new Date(user.createdAt);
      if (!isNaN(date.getTime())) {
        joinDate = date.toLocaleDateString('en-US', {
          month: '2-digit',
          day: '2-digit',
          year: 'numeric'
        });
      }
    }
  } catch (error) {
    console.error('Error parsing date for user:', user.uid, error);
  }

  return {
    id: index + 1,
    _id: user.uid, // use uid for routing
    name: user.username || 'Unknown User',
    email: user.email,
    advisor: '-',
    joinDate,
    role: 'USER',
    avatar: user.username ? user.username.charAt(0).toUpperCase() : 'U',
    profileImage: user.profileImage,
    isPremium: user.isPremium,
    subscriptionStatus: user.userSubscriptionStatus,
    isNotificationAllowed: user.isNotificationAllowed,
    uid: user.uid
  };
});


 // Client-side filtering for search and role filters
 const filteredData = transformedUserData.filter((user: any) => {
   const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
   user.email.toLowerCase().includes(searchTerm.toLowerCase());

   // All are users; no role filtering
   return matchesSearch;
 });

 // Calculate pagination
 const totalPages = Math.ceil(filteredData.length / itemsPerPage);
 const indexOfLastItem = currentPage * itemsPerPage;
 const indexOfFirstItem = indexOfLastItem - itemsPerPage;
 const paginatedData = filteredData.slice(indexOfFirstItem, indexOfLastItem);

 // Auto-adjust current page if it exceeds available pages
 useEffect(() => {
   if (filteredData.length > 0 && totalPages > 0 && currentPage > totalPages) {
     setCurrentPage(totalPages);
   }
 }, [filteredData.length, totalPages]);

function ActionDropdown({ userId, userData }: { userId: number; userData: any }) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (activeDropdown !== userId) return;
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeDropdown, userId]);

  const handleStatusChange = async () => {
    try {
      setUpdatingStatus(true);
      const next = ((userData as any).accountStatus === 'ACTIVE') ? 'INACTIVE' : 'ACTIVE';
      const { default: FirebaseUserService } = await import('@/services/firebaseUserService');
      await FirebaseUserService.updateAccountStatus(userData.uid, next);
      fetchUsers();
      setShowStatusDialog(false);
      setActiveDropdown(null);
    } catch (error) {
      console.error('Failed to update status', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

    return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setActiveDropdown(prev => (prev === userId ? null : userId))}
          className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="More actions"
        >
          <MoreVertical size={16} className="text-gray-500" />
        </button>

        {activeDropdown === userId && (
          <div className="fixed sm:absolute right-4 sm:right-0 mt-1 w-40 bg-white dark:bg-gray-800 rounded-[7px] shadow-xl border border-gray-200 dark:border-gray-700 z-50">
            <ActionMenuItem
              label="View"
              onClick={() => {
                router.push(`/user-management/user-details-info/${userData._id}`);
                setActiveDropdown(null);
              }}
              className="rounded-t-lg border-b border-gray-200 dark:border-gray-600"
            />
            <ActionMenuItem
              label="Edit"
              onClick={() => {
                router.push(`/user-management/user-edit/${userData._id}`);
                setActiveDropdown(null);
              }}
              className="border-b border-gray-200 dark:border-gray-600"
            />
            <ActionMenuItem
              label={(userData as any).accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
              tone={(userData as any).accountStatus === 'ACTIVE' ? 'danger' : 'success'}
              onClick={() => {
                setShowStatusDialog(true);
                setActiveDropdown(null);
              }}
              className="rounded-b-lg"
            />
          </div>
        )}
      </div>

      {/* Status Change Confirmation Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent className="max-w-[340px] !rounded-[2rem] p-6 text-center shadow-lg border-0 bg-white" hideClose>
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-4">
              <UserCheck className="w-6 h-6 text-blue-600" />
            </div>
            <DialogTitle className="font-adelle text-[17px] font-medium text-gray-800">
              Confirm Status Change
            </DialogTitle>
            <p className="mb-7 text-lightGray text-base">
              {(userData as any).accountStatus === 'ACTIVE' 
                ? 'Do you want to deactivate this user?' 
                : 'Do you want to activate this user?'}
            </p>
            <div className="flex gap-3 w-full">
              <Button 
                variant="outline" 
                className="flex-1 py-2 rounded-[7px] border border-black bg-white text-black font-semibold shadow-none"
                onClick={() => setShowStatusDialog(false)}
                disabled={updatingStatus}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 py-2 rounded-[7px] bg-gradient-to-r from-theme-primary to-theme-secondary text-white font-semibold hover:opacity-90 transition-opacity border-none shadow-none"
                onClick={handleStatusChange}
                disabled={updatingStatus}
              >
                {updatingStatus ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Updating...
                  </>
                ) : (
                  'Yes, Confirm'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete flow removed for AppUser records */}
    </>
  );
}

  return (
      <div>
          <main className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {/* Header with integrated search */}
        <div className="mb-6 pl-4 pt-3">
        <div className="flex flex-col gap-4">
            {/* Top row with title and search */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
               <h1
  className="font-bold flex items-center gap-2 text-[20px] leading-[100%] tracking-[0] mb-[2px] text-gray-900 dark:text-white"
  style={{ fontFamily: 'Adelle, serif' }}
>
  {loading ? 'Loading...' : `${searchTerm ? filteredData.length : totalUsers} User${(searchTerm ? filteredData.length : totalUsers) !== 1 ? 's' : ''}`}
              </h1>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pr-4">
                {/* Compact Search Bar */}
              <div className="relative w-full sm:w-64 md:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
  <Input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
    className="pl-9 text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-[5px] focus:outline-none"
                />
</div>
              </div>
            </div>
          </div>
        </div>
        {/* TODO use shadcn table and butoons */}
        {/* Table Container with horizontal scrolling for all screen sizes */}
<div className="bg-white dark:bg-gray-900 px-0 pt-2 sm:pt-1 lg:pt-4">
  <div className="overflow-x-auto scrollbar-hide lg:min-h-[384px]">
  <table className="w-full min-w-[600px] sm:min-w-[800px] border-b border-gray-200 dark:border-gray-700 table-fixed">

   <thead className="bg-white dark:bg-gray-700">
              <tr>
              <th className="px-6 py-3 text-left w-[25%]">User</th>
              <th className="px-4 py-3 text-left w-[22%]">Email</th>
              <th className="px-4 py-3 text-left w-[15%]">Joining Date</th>
              <th className="px-4 py-3 text-left w-[15%]">Subscription</th>
              <th className="px-4 py-3 text-left w-[15%]">Account Status</th>
              {paginatedData.length > 0 && <th className="px-4 py-3 text-center w-[8%]">Actions</th>}
              </tr>
            </thead>

<TableBody className="bg-white dark:bg-gray-800 w-full">
  {loading ? (
    <TableRow>
      <TableCell colSpan={5} className="px-4 py-8 text-center text-sm text-lightGray dark:text-gray-400">
        <span className="px-6">Loading users...</span>
      </TableCell>
    </TableRow>
  ) : error ? (
    <TableRow>
      <TableCell colSpan={5} className="px-4 py-8 text-center text-sm text-red-500 dark:text-red-400">
        <span className="px-6">{error}</span>
      </TableCell>
    </TableRow>
  ) : paginatedData.length === 0 ? (
    <TableRow>
      <TableCell colSpan={5} className="px-4 py-4 text-center text-sm text-lightGray dark:text-gray-400">
        <span className="px-6">No users found</span>
      </TableCell>
    </TableRow>
  ) : (
    paginatedData.map((user) => (
      <TableRow key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-200 dark:border-gray-700">
        <TableCell className="px-6 py-4 text-left">
          <div className="flex items-center overflow-hidden">
            <div className="w-10 h-10 bg-gradient-to-r from-[#4F46E5] to-[#2CB1A1] rounded-full flex items-center justify-center text-white font-medium flex-shrink-0">
              {user.avatar}
            </div>
            <div className="ml-3 overflow-hidden">
              <div className="text-sm font-medium text-lightGray dark:text-white truncate">{user.name}</div>
            </div>
          </div>
        </TableCell>
        <TableCell className="px-4 py-4 text-left text-sm text-lightGray dark:text-gray-400">
          <div className="truncate">{user.email}</div>
        </TableCell>
        <TableCell className="px-4 py-4 whitespace-nowrap text-left text-sm text-lightGray dark:text-gray-300">
          <span>{user.joinDate}</span>
        </TableCell>
        <TableCell className="px-4 py-4 whitespace-nowrap text-left text-sm text-lightGray">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            user.subscriptionStatus === 'SUBSCRIBED' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {user.subscriptionStatus}
          </span>
        </TableCell>
        <TableCell className="px-4 py-4 whitespace-nowrap text-left text-sm text-lightGray">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            (((user as any).accountStatus || '').toUpperCase() === 'ACTIVE')
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {(((user as any).accountStatus) || 'INACTIVE')}
          </span>
        </TableCell>
        <TableCell className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium">
          <div className="flex justify-center items-center">
            <ActionDropdown userId={user.id} userData={user} />
          </div>
        </TableCell>
      </TableRow>
    ))
  )}
</TableBody>
          </table>
        </div>
      </div>



</main>
{/* Only show pagination when there are results and more than one page */}
{filteredData.length > 0 && totalPages > 1 ? (
  <div className="flex justify-end w-full mt-2">
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      totalItems={filteredData.length}
      itemsPerPage={itemsPerPage}
      onPageChange={setCurrentPage}
      itemName="results"
      showInfo={false}
    />
  </div>
) : null}
    </div>
  );
};

export default UserTable;

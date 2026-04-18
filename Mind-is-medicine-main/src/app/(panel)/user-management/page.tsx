
"use client" ;

import UserTableIndex from '@/components/users/index'

import { User2 } from 'lucide-react';
import React from 'react'
import AuthGuard from '@/components/common/AuthGuard';



export default function UsertablePage() {
  return (
    <AuthGuard>
      <UserTableIndex/>
    </AuthGuard>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  FileText,
  Plus,
  Eye,
  CheckCircle,
  Send,
  PenTool,
  Lock,
  XCircle,
  LayoutTemplate,
  FileStack,
  Clock,
  Activity
} from 'lucide-react';

const CONTRACT_STATES = {
  CREATED: 'created',
  APPROVED: 'approved',
  SENT: 'sent',
  SIGNED: 'signed',
  LOCKED: 'locked',
  REVOKED: 'revoked'
};

const getStatusInfo = (status) => {
  const statusMap = {
    created: { label: 'Created', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    approved: { label: 'Approved', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
    sent: { label: 'Sent', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    signed: { label: 'Signed', color: 'bg-green-100 text-green-800 border-green-200' },
    locked: { label: 'Locked', color: 'bg-gray-100 text-gray-800 border-gray-200' },
    revoked: { label: 'Revoked', color: 'bg-red-100 text-red-800 border-red-200' }
  };
  return statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-800 border-gray-200' };
};

const getValidTransitions = (status) => {
  const transitions = {
    created: ['approved', 'revoked'],
    approved: ['sent', 'revoked'],
    sent: ['signed', 'revoked'],
    signed: ['locked'],
    locked: [],
    revoked: []
  };
  return transitions[status] || [];
};

const getTransitionButton = (targetStatus) => {
  const buttonMap = {
    approved: { label: 'Approve', icon: CheckCircle, variant: 'default' },
    sent: { label: 'Send', icon: Send, variant: 'default' },
    signed: { label: 'Mark Signed', icon: PenTool, variant: 'default' },
    locked: { label: 'Lock', icon: Lock, variant: 'secondary' },
    revoked: { label: 'Revoke', icon: XCircle, variant: 'destructive' }
  };
  return buttonMap[targetStatus] || { label: targetStatus, icon: Activity, variant: 'outline' };
};

export default function Dashboard() {
  const [contracts, setContracts] = useState([]);
  const [blueprints, setBlueprints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [transitionDialog, setTransitionDialog] = useState({ open: false, contract: null, targetStatus: null });

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? `?category=${filter}` : '';
      const [contractsRes, blueprintsRes, statsRes] = await Promise.all([
        fetch(`/api/contracts${params}`),
        fetch('/api/blueprints'),
        fetch('/api/stats')
      ]);

      if (contractsRes.ok) setContracts(await contractsRes.json());
      if (blueprintsRes.ok) setBlueprints(await blueprintsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleTransition = async () => {
    const { contract, targetStatus } = transitionDialog;
    if (!contract || !targetStatus) return;

    try {
      const res = await fetch(`/api/contracts/${contract.id}/transition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newStatus: targetStatus })
      });

      if (res.ok) {
        toast.success(`Contract ${targetStatus} successfully`);
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Failed to update contract status');
      }
    } catch (error) {
      console.error('Error transitioning contract:', error);
      toast.error('Failed to update contract status');
    } finally {
      setTransitionDialog({ open: false, contract: null, targetStatus: null });
    }
  };

  const openTransitionDialog = (contract, targetStatus) => {
    setTransitionDialog({ open: true, contract, targetStatus });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <FileText className="h-8 w-8 text-primary" />
              <h1 className="text-xl font-bold text-gray-900">Contract Manager</h1>
            </div>
            <nav className="flex items-center gap-4">
              <Link href="/api-docs">
                <Button variant="ghost" size="sm">
                  API Docs
                </Button>
              </Link>
              <Link href="/blueprints">
                <Button variant="outline" className="gap-2">
                  <LayoutTemplate className="h-4 w-4" />
                  Blueprints
                </Button>
              </Link>
              <Link href="/contracts/new">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  New Contract
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contracts</CardTitle>
              <FileStack className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalContracts || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Blueprints</CardTitle>
              <LayoutTemplate className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalBlueprints || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.byCategory?.pending || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Signed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.byCategory?.signed || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Contract List */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Contracts</CardTitle>
                <CardDescription>Manage your contracts and track their lifecycle</CardDescription>
              </div>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Contracts</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="signed">Signed</SelectItem>
                  <SelectItem value="revoked">Revoked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : contracts.length === 0 ? (
              <div className="text-center py-12">
                <FileStack className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">No contracts found</h3>
                <p className="text-muted-foreground mb-4">Get started by creating your first contract.</p>
                <Link href="/contracts/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Contract
                  </Button>
                </Link>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contract Name</TableHead>
                    <TableHead>Blueprint</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contracts.map((contract) => {
                    const statusInfo = getStatusInfo(contract.status);
                    const validTransitions = getValidTransitions(contract.status);

                    return (
                      <TableRow key={contract.id}>
                        <TableCell className="font-medium">{contract.name}</TableCell>
                        <TableCell>{contract.blueprintName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={statusInfo.color}>
                            {statusInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(contract.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Link href={`/contracts/${contract.id}`}>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            {validTransitions.map((targetStatus) => {
                              const btnInfo = getTransitionButton(targetStatus);
                              const Icon = btnInfo.icon;
                              return (
                                <Button
                                  key={targetStatus}
                                  variant={btnInfo.variant}
                                  size="sm"
                                  onClick={() => openTransitionDialog(contract, targetStatus)}
                                >
                                  <Icon className="h-4 w-4" />
                                </Button>
                              );
                            })}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Transition Confirmation Dialog */}
      <Dialog open={transitionDialog.open} onOpenChange={(open) => !open && setTransitionDialog({ open: false, contract: null, targetStatus: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Status Change</DialogTitle>
            <DialogDescription>
              Are you sure you want to change the status of "{transitionDialog.contract?.name}" to{' '}
              <span className="font-semibold">{transitionDialog.targetStatus}</span>?
              {transitionDialog.targetStatus === 'revoked' && (
                <span className="block mt-2 text-red-600">
                  Warning: This action cannot be undone. The contract will be permanently revoked.
                </span>
              )}
              {transitionDialog.targetStatus === 'locked' && (
                <span className="block mt-2 text-amber-600">
                  Warning: Locking the contract will make it immutable.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransitionDialog({ open: false, contract: null, targetStatus: null })}>
              Cancel
            </Button>
            <Button
              variant={transitionDialog.targetStatus === 'revoked' ? 'destructive' : 'default'}
              onClick={handleTransition}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

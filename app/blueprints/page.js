'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  LayoutTemplate,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  FileText,
  Calendar,
  PenTool,
  CheckSquare,
  Type
} from 'lucide-react';

const getFieldIcon = (type) => {
  const icons = {
    text: Type,
    date: Calendar,
    signature: PenTool,
    checkbox: CheckSquare
  };
  return icons[type] || Type;
};

export default function BlueprintsPage() {
  const [blueprints, setBlueprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, blueprint: null });

  useEffect(() => {
    fetchBlueprints();
  }, []);

  const fetchBlueprints = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/blueprints');
      if (res.ok) {
        setBlueprints(await res.json());
      }
    } catch (error) {
      console.error('Error fetching blueprints:', error);
      toast.error('Failed to load blueprints');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const { blueprint } = deleteDialog;
    if (!blueprint) return;

    try {
      const res = await fetch(`/api/blueprints/${blueprint.id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        toast.success('Blueprint deleted successfully');
        fetchBlueprints();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Failed to delete blueprint');
      }
    } catch (error) {
      console.error('Error deleting blueprint:', error);
      toast.error('Failed to delete blueprint');
    } finally {
      setDeleteDialog({ open: false, blueprint: null });
    }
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
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <LayoutTemplate className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold text-gray-900">Blueprints</h1>
              </div>
            </div>
            <Link href="/blueprints/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Blueprint
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading blueprints...</div>
        ) : blueprints.length === 0 ? (
          <div className="text-center py-12">
            <LayoutTemplate className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No blueprints yet</h3>
            <p className="text-muted-foreground mb-4">Create your first blueprint to start making contracts.</p>
            <Link href="/blueprints/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Blueprint
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blueprints.map((blueprint) => (
              <Card key={blueprint.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{blueprint.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {blueprint.description || 'No description'}
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Link href={`/blueprints/${blueprint.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteDialog({ open: true, blueprint })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Fields ({blueprint.fields?.length || 0})</p>
                      <div className="flex flex-wrap gap-2">
                        {blueprint.fields?.slice(0, 5).map((field) => {
                          const Icon = getFieldIcon(field.type);
                          return (
                            <Badge key={field.id} variant="secondary" className="gap-1">
                              <Icon className="h-3 w-3" />
                              {field.label}
                            </Badge>
                          );
                        })}
                        {blueprint.fields?.length > 5 && (
                          <Badge variant="outline">+{blueprint.fields.length - 5} more</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="text-xs text-muted-foreground">
                        Created {formatDate(blueprint.createdAt)}
                      </span>
                      <Link href={`/contracts/new?blueprintId=${blueprint.id}`}>
                        <Button size="sm" variant="outline" className="gap-1">
                          <FileText className="h-3 w-3" />
                          Use
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, blueprint: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Blueprint</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteDialog.blueprint?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, blueprint: null })}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

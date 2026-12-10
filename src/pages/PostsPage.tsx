import { useMemo, useState } from 'react';
import { FileText, Pencil, Plus, SearchX, Trash2 } from 'lucide-react';
import { useAppData } from '../state/app-data';
import { useConfirm, useToast } from '../state/feedback';
import { Button, IconButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { SearchInput } from '../components/ui/SearchInput';
import { Select } from '../components/ui/Field';
import { SortLabel } from '../components/ui/SortLabel';
import { Pagination } from '../components/ui/Pagination';
import { EmptyState } from '../components/ui/EmptyState';
import { PostFormModal } from '../components/forms/PostFormModal';
import { useTable } from '../lib/use-table';
import { num, relativeTime } from '../lib/format';
import type { Post, PostStatus } from '../lib/types';

const STATUSES: Array<PostStatus | 'all'> = ['all', 'published', 'draft', 'archived'];

const toneFor = (status: PostStatus) =>
  status === 'published' ? 'green' : status === 'draft' ? 'amber' : 'neutral';

export const PostsPage = () => {
  const { data, deletePosts } = useAppData();
  const toast = useToast();
  const confirm = useConfirm();
  const [status, setStatus] = useState<PostStatus | 'all'>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);

  const rows = useMemo(
    () => (data?.posts ?? []).filter((post) => status === 'all' || post.status === status),
    [data, status],
  );

  const searchable = useMemo(
    () => (post: Post) => `${post.title} ${post.body} ${post.tags.join(' ')} ${post.author}`,
    [],
  );

  const sorters = useMemo(
    () => ({
      title: (post: Post) => post.title,
      status: (post: Post) => post.status,
      views: (post: Post) => post.views,
      updated: (post: Post) => new Date(post.updatedAt).getTime(),
    }),
    [],
  );

  const table = useTable<Post>({
    rows,
    searchable,
    sorters,
    initialSort: { key: 'updated', dir: 'desc' },
    pageSize: 8,
  });

  const pageIds = table.pageRows.map((post) => post.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));

  const toggleAll = () =>
    setSelected((current) =>
      allSelected ? current.filter((id) => !pageIds.includes(id)) : Array.from(new Set([...current, ...pageIds])),
    );

  const toggleOne = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (post: Post) => {
    setEditing(post);
    setModalOpen(true);
  };

  const remove = async (ids: string[]) => {
    const ok = await confirm({
      title: ids.length > 1 ? `Delete ${ids.length} posts?` : 'Delete this post?',
      description: 'This removes the record from the workspace. It cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    deletePosts(ids);
    setSelected((current) => current.filter((id) => !ids.includes(id)));
    toast({ title: 'Posts deleted', description: `${ids.length} record(s) removed.`, variant: 'success' });
  };

  const published = rows.filter((post) => post.status === 'published').length;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h2 className="page-title">Posts</h2>
          <p className="page-sub">
            {num(rows.length)} posts, {num(published)} published. Drafts stay out of the public list.
          </p>
        </div>
        <div className="page-actions">
          <Button variant="primary" icon={<Plus size={16} />} onClick={openNew}>
            New post
          </Button>
        </div>
      </div>

      <Card padded={false}>
        <div className="toolbar">
          <SearchInput value={table.query} onChange={table.setQuery} placeholder="Search posts" />
          <div className="toolbar-right">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as PostStatus | 'all');
                table.setPage(1);
              }}
              aria-label="Filter by status"
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item === 'all' ? 'All posts' : item}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {selected.length > 0 ? (
          <div className="bulkbar">
            <span>{selected.length} selected</span>
            <div className="bulkbar-actions">
              <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
                Clear
              </Button>
              <Button size="sm" variant="danger" icon={<Trash2 size={14} />} onClick={() => remove(selected)}>
                Delete selected
              </Button>
            </div>
          </div>
        ) : null}

        {table.total === 0 ? (
          <EmptyState
            icon={table.query || status !== 'all' ? <SearchX size={22} /> : <FileText size={22} />}
            title={table.query || status !== 'all' ? 'No posts match' : 'No posts yet'}
            message={
              table.query || status !== 'all'
                ? 'Try another search term or switch the status filter.'
                : 'Write the first post to keep release notes and guides in one place.'
            }
            action={
              table.query || status !== 'all' ? (
                <Button
                  onClick={() => {
                    table.setQuery('');
                    setStatus('all');
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button variant="primary" onClick={openNew}>
                  New post
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th className="th-check">
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        aria-label="Select all posts on this page"
                      />
                    </th>
                    <th>
                      <SortLabel label="Title" sortKey="title" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th>
                      <SortLabel label="Status" sortKey="status" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="col-sm-hide">Tags</th>
                    <th className="num col-sm-hide">
                      <SortLabel label="Views" sortKey="views" sort={table.sort} onSort={table.toggleSort} align="right" />
                    </th>
                    <th>
                      <SortLabel label="Updated" sortKey="updated" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {table.pageRows.map((post) => (
                    <tr key={post.id} className={selected.includes(post.id) ? 'row-selected' : undefined}>
                      <td className="th-check">
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={selected.includes(post.id)}
                          onChange={() => toggleOne(post.id)}
                          aria-label={`Select ${post.title}`}
                        />
                      </td>
                      <td>
                        <span className="cell-strong">{post.title}</span>
                        <span className="cell-sub cell-clip">{post.body}</span>
                      </td>
                      <td>
                        <Badge tone={toneFor(post.status)} dot>
                          {post.status}
                        </Badge>
                      </td>
                      <td className="col-sm-hide">
                        <div className="tag-row">
                          {post.tags.length === 0 ? <span className="cell-muted">none</span> : null}
                          {post.tags.map((tag) => (
                            <span className="tag" key={tag}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="num mono col-sm-hide">{num(post.views)}</td>
                      <td className="cell-muted">{relativeTime(post.updatedAt)}</td>
                      <td className="th-actions">
                        <div className="row-actions">
                          <IconButton label={`Edit ${post.title}`} onClick={() => openEdit(post)}>
                            <Pencil size={15} />
                          </IconButton>
                          <IconButton label={`Delete ${post.title}`} onClick={() => remove([post.id])}>
                            <Trash2 size={15} />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={table.page}
              pageCount={table.pageCount}
              from={table.from}
              to={table.to}
              total={table.total}
              onChange={table.setPage}
            />
          </>
        )}
      </Card>

      <PostFormModal open={modalOpen} onClose={() => setModalOpen(false)} post={editing} />
    </div>
  );
};

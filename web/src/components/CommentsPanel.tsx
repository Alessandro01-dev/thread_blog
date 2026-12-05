"use client";

import { Alert, Button, Modal, Offcanvas, Spinner } from "react-bootstrap";
import type { CommentItem, CurrentUser } from "@/lib/comments";
import AddComment from "./AddComment";
import SingleComment from "./SingleComment";

type Props = {
  show: boolean;
  onHide: () => void;
  isDesktop: boolean;
  blogPostId: string;
  currentUser: CurrentUser | null;
  comments: CommentItem[];
  totalComments: number;
  isLoading: boolean;
  error: string | null;
  onLoadMore: () => void;
  onCommentsChanged: () => Promise<void>;
  onDeleteComment: (commentId: string) => void;
};

export default function CommentsPanel({
  show,
  onHide,
  isDesktop,
  blogPostId,
  currentUser,
  comments,
  totalComments,
  isLoading,
  error,
  onLoadMore,
  onCommentsChanged,
  onDeleteComment,
}: Props) {
  const title = `Comments (${totalComments})`;

  const body = (
    <>
      <AddComment
        blogPostId={blogPostId}
        currentUser={currentUser}
        onCreated={onCommentsChanged}
      />

      {comments.length === 0 && !isLoading && (
        <Alert className="text-center mt-3" variant="warning">
          This article has no comments yet
        </Alert>
      )}

      {comments.map((comment) => (
        <SingleComment
          key={comment.id}
          comment={comment}
          isOwner={!!currentUser && comment.author.id === currentUser.id}
          onDelete={onDeleteComment}
        />
      ))}

      {isLoading && <Spinner className="d-block mx-auto mt-3" />}

      {error && (
        <Alert className="text-center mt-3" variant="danger">
          {error}
        </Alert>
      )}

      {totalComments > comments.length && !isLoading && (
        <Button
          className="d-block mt-3 mx-auto rounded-pill"
          size="sm"
          variant="dark"
          onClick={onLoadMore}
        >
          Load more
        </Button>
      )}
    </>
  );

  if (isDesktop) {
    return (
      <Offcanvas show={show} onHide={onHide} placement="end">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>{title}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>{body}</Offcanvas.Body>
      </Offcanvas>
    );
  }

  return (
    <Modal
      show={show}
      onHide={onHide}
      dialogClassName="comment-modal"
      contentClassName="comment-modal-content"
    >
      <Modal.Header className="border-0" closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{body}</Modal.Body>
    </Modal>
  );
}

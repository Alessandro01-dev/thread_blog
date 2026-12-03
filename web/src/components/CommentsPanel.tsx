"use client";

import Link from "next/link";
import { Alert, Button, Modal, Offcanvas, Spinner } from "react-bootstrap";
import type { CommentItem } from "@/lib/comments";
import SingleComment from "./SingleComment";

type Props = {
  show: boolean;
  onHide: () => void;
  isDesktop: boolean;
  comments: CommentItem[];
  totalComments: number;
  isLoading: boolean;
  error: string | null;
  onLoadMore: () => void;
};

export default function CommentsPanel({
  show,
  onHide,
  isDesktop,
  comments,
  totalComments,
  isLoading,
  error,
  onLoadMore,
}: Props) {
  const title = `Comments (${totalComments})`;

  const body = (
    <>
      <Alert variant="info" className="text-center small">
        Please <Link href="/login">Login</Link> to leave a comment.
      </Alert>

      {comments.length === 0 && !isLoading && (
        <Alert className="text-center mt-3" variant="warning">
          This article has no comments yet
        </Alert>
      )}

      {comments.map((comment) => (
        <SingleComment key={comment.id} comment={comment} />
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

"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Dropdown } from "react-bootstrap";
import { Bookmark, Edit, LogOut, User } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import Avatar from "./Avatar";

export default function ProfileCard({
  user,
  shrinked,
}: {
  user: { name: string; image: string };
  shrinked: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Dropdown align="end">
      <Dropdown.Toggle
        as="div"
        id="profile-dropdown"
        className="profile-card-container"
      >
        <p
          className={`${shrinked ? "profile-shrinked-fullname" : "profile-fullname"} m-0 px-2 py-1`}
        >
          {user.name}
        </p>
        <div
          className={
            shrinked
              ? "profile-avatar-shrinked-container"
              : "profile-avatar-container"
          }
        >
          <Avatar name={user.name} src={user.image} />
        </div>
      </Dropdown.Toggle>

      <Dropdown.Menu>
        <Dropdown.Item
          as={Link}
          href="/newArticlePage"
          className="d-flex align-items-center gap-2"
        >
          <Edit size={16} />
          Post Article
        </Dropdown.Item>
        <Dropdown.Item
          as={Link}
          href="/favoritesPage"
          className="d-flex align-items-center gap-2"
        >
          <Bookmark size={16} />
          Favorites
        </Dropdown.Item>
        <Dropdown.Item
          as={Link}
          href="/profilePage"
          className="d-flex align-items-center gap-2"
        >
          <User size={16} />
          Profile
        </Dropdown.Item>
        <Dropdown.Divider />
        <Dropdown.Item
          as="button"
          className="d-flex align-items-center gap-2"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await logoutAction();
            })
          }
        >
          <LogOut size={16} />
          Log out
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}

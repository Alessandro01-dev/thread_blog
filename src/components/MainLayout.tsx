import { auth } from "@/auth";
import { getTheme } from "@/lib/theme";
import CustomNavbar from "./CustomNavbar";
import CustomFooter from "./CustomFooter";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const theme = await getTheme();
  const user = session?.user
    ? { name: session.user.name ?? "", image: session.user.image ?? "" }
    : null;

  return (
    <div className="d-flex flex-column min-vh-100">
      <CustomNavbar user={user} theme={theme} />
      <div className="container flex-grow-1">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <main className="main-container">{children}</main>
          </div>
        </div>
      </div>
      <CustomFooter />
    </div>
  );
}

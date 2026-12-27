import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <Container className="pt-32 pb-20 text-center">
      <h1 className="mb-4 text-2xl font-bold">ページが見つかりません</h1>
      <Link
        href={routes.billsList()}
        className="font-bold text-primary-accent underline"
      >
        議案をみる
      </Link>
    </Container>
  );
}

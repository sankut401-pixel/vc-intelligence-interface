import { COMPANIES } from "@/lib/data";
import { ListsView } from "@/components/lists-view";

export default function ListsPage() {
  return <ListsView companies={COMPANIES} />;
}

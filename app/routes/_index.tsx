import { Form, redirect, useLoaderData } from "react-router";
import { prisma } from "../db.server";

type TodoDto = {
  id: number;
  title: string;
  completed: boolean;
};

export async function loader() {
  const todos = await prisma.todo.findMany({
    orderBy: { createdAt: "desc" },
  });

  const dto: TodoDto[] = todos.map((todo) => ({
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
  }));

  return { todos: dto };
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const intent = formData.get("_intent");

  if (intent === "create") {
    const title = formData.get("title");
    if (typeof title === "string" && title.trim().length > 0) {
      await prisma.todo.create({ data: { title: title.trim() } });
    }
    return redirect("/");
  }

  if (intent === "toggle") {
    const id = Number(formData.get("id"));
    const completed = formData.get("completed") === "true";
    if (Number.isFinite(id)) {
      await prisma.todo.update({
        where: { id },
        data: { completed: !completed },
      });
    }
    return redirect("/");
  }

  if (intent === "delete") {
    const id = Number(formData.get("id"));
    if (Number.isFinite(id)) {
      await prisma.todo.delete({ where: { id } });
    }
    return redirect("/");
  }

  return redirect("/");
}

export default function Index() {
  const { todos } = useLoaderData() as { todos: TodoDto[] };

  return (
    <div className="container">
      <header>
        <h1>TODO</h1>
        <p className="muted">React Router（Framework Mode） + Prisma + MySQL</p>
      </header>

      <section className="card">
        <h2>追加</h2>
        <Form method="post" replace>
          <input type="hidden" name="_intent" value="create" />
          <div className="row">
            <input className="input" name="title" placeholder="やること" />
            <button className="button" type="submit">
              Add
            </button>
          </div>
        </Form>
      </section>

      <section className="card">
        <h2>一覧</h2>
        {todos.length === 0 ? (
          <p className="muted">まだありません</p>
        ) : (
          <ul className="list">
            {todos.map((todo) => (
              <li className="listItem" key={todo.id}>
                <Form method="post" replace>
                  <input type="hidden" name="_intent" value="toggle" />
                  <input type="hidden" name="id" value={todo.id} />
                  <input
                    type="hidden"
                    name="completed"
                    value={String(todo.completed)}
                  />
                  <button
                    className="checkbox"
                    type="submit"
                    aria-label="Toggle"
                  >
                    {todo.completed ? "☑" : "☐"}
                  </button>
                </Form>

                <span
                  style={{
                    flex: 1,
                    textDecoration: todo.completed ? "line-through" : "none",
                  }}
                >
                  {todo.title}
                </span>

                <Form method="post" replace>
                  <input type="hidden" name="_intent" value="delete" />
                  <input type="hidden" name="id" value={todo.id} />
                  <button className="delete" type="submit" aria-label="Delete">
                    ✕
                  </button>
                </Form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

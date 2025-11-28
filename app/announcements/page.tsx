import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter } from "lucide-react"
import { format } from "date-fns"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

async function getAnnouncements(category?: string) {
  const where = {
    isPublished: true,
    ...(category && category !== "all" ? { category } : {}),
  }

  return prisma.announcement.findMany({
    where,
    include: {
      author: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })
}

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: { category?: string }
}) {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const category = searchParams?.category || "all"
  const announcements = await getAnnouncements(category)

  const categories = [
    { value: "all", label: "All" },
    { value: "akademik", label: "Akademik" },
    { value: "lomba", label: "Lomba" },
    { value: "seminar", label: "Seminar" },
    { value: "general", label: "General" },
  ]

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Pengumuman</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Informasi dan pengumuman terbaru dari kampus
          </p>
        </div>
        {user.role === "ADMIN" && (
          <Link href="/announcements/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Buat Pengumuman
            </Button>
          </Link>
        )}
      </div>

      <Tabs defaultValue={category} className="w-full">
        <TabsList>
          {categories.map((cat) => (
            <Link key={cat.value} href={`/announcements?category=${cat.value}`}>
              <TabsTrigger value={cat.value}>{cat.label}</TabsTrigger>
            </Link>
          ))}
        </TabsList>

        <TabsContent value={category} className="mt-6">
          {announcements.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-neutral-600 dark:text-neutral-400">
                  Tidak ada pengumuman untuk kategori ini
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {announcements.map((announcement) => (
                <Card key={announcement.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle>{announcement.title}</CardTitle>
                        <CardDescription>
                          Oleh {announcement.author.name} • {format(new Date(announcement.createdAt), "dd MMMM yyyy, HH:mm")}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">{announcement.category}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                      {announcement.content}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

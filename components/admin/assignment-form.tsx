"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface Course {
  id: string
  code: string
  name: string
}

interface Assignment {
  id: string
  courseId: string
  title: string
  description?: string | null
  dueDate: Date
  maxScore: number
  type: string
  status: string
  fileUrl?: string | null
  videoUrl?: string | null
  course?: Course
}

export function AssignmentForm({
  assignment,
  courses,
}: {
  assignment?: Assignment
  courses: Course[]
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  const dueDateValue = assignment
    ? new Date(assignment.dueDate).toISOString().slice(0, 16)
    : ""

  const [formData, setFormData] = useState({
    courseId: assignment?.courseId || "",
    title: assignment?.title || "",
    description: assignment?.description || "",
    dueDate: dueDateValue,
    maxScore: assignment?.maxScore.toString() || "100",
    type: assignment?.type || "homework",
    status: assignment?.status || "published",
    fileUrl: assignment?.fileUrl || "",
    videoUrl: assignment?.videoUrl || "",
  })
  
  const [file, setFile] = useState<File | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = assignment
        ? `/api/admin/assignments/${assignment.id}`
        : "/api/admin/assignments"
      const method = assignment ? "PUT" : "POST"

      let fileUrl = formData.fileUrl

      // Upload file jika ada
      if (file) {
        const formDataUpload = new FormData()
        formDataUpload.append("file", file)
        
        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formDataUpload,
        })
        
        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json()
          fileUrl = uploadData.url
        } else {
          alert("Gagal upload file")
          setLoading(false)
          return
        }
      }

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          fileUrl: fileUrl || null,
          videoUrl: formData.videoUrl || null,
          maxScore: parseInt(formData.maxScore),
        }),
      })

      if (response.ok) {
        router.push("/assignments")
        router.refresh()
      } else {
        const errorData = await response.json().catch(() => ({}))
        alert(errorData.error || "Gagal menyimpan tugas")
      }
    } catch (error) {
      alert("Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informasi Tugas</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="courseId">Mata Kuliah</Label>
            <Select
              value={formData.courseId}
              onValueChange={(value) => setFormData({ ...formData, courseId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih mata kuliah" />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.code} - {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Judul Tugas</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dueDate">Deadline</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxScore">Max Score</Label>
              <Input
                id="maxScore"
                type="number"
                min="0"
                max="100"
                value={formData.maxScore}
                onChange={(e) => setFormData({ ...formData, maxScore: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Tipe</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="homework">Homework</SelectItem>
                  <SelectItem value="quiz">Quiz</SelectItem>
                  <SelectItem value="project">Project</SelectItem>
                  <SelectItem value="exam">Exam</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">Upload File (Opsional)</Label>
            <Input
              id="file"
              type="file"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0]
                if (selectedFile) {
                  setFile(selectedFile)
                  // Simpan file ke formData untuk preview
                  const reader = new FileReader()
                  reader.onload = () => {
                    // File akan diupload via FormData
                  }
                  reader.readAsDataURL(selectedFile)
                }
              }}
            />
            {assignment?.fileUrl && !file && (
              <p className="text-xs text-neutral-500">
                File saat ini: <a href={assignment.fileUrl} target="_blank" rel="noopener noreferrer" className="underline">Lihat file</a>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="videoUrl">URL Video (Opsional)</Label>
            <Input
              id="videoUrl"
              type="url"
              value={formData.videoUrl}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
            />
            {formData.videoUrl && (
              <p className="text-xs text-neutral-500">
                Pastikan URL video valid (YouTube, Vimeo, dll)
              </p>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : assignment ? "Update Tugas" : "Tambah Tugas"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Batal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}


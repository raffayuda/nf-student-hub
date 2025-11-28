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
import { MultiSelect } from "@/components/ui/multi-select"

interface User {
  id: string
  name: string
  studentId: string
}

interface Course {
  id: string
  code: string
  name: string
}

interface Schedule {
  id: string
  courseId?: string | null
  title: string
  description?: string | null
  startTime: Date
  endTime: Date
  type: string
  location?: string | null
  participantIds?: string[]
}

export function ScheduleForm({
  schedule,
  users,
  courses,
}: {
  schedule?: Schedule
  users: User[]
  courses: Course[]
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  const startTimeValue = schedule
    ? new Date(schedule.startTime).toISOString().slice(0, 16)
    : ""
  const endTimeValue = schedule
    ? new Date(schedule.endTime).toISOString().slice(0, 16)
    : ""

  const [formData, setFormData] = useState({
    userIds: schedule?.participantIds || [],
    courseId: schedule?.courseId || "",
    title: schedule?.title || "",
    description: schedule?.description || "",
    startTime: startTimeValue,
    endTime: endTimeValue,
    type: schedule?.type || "class",
    location: schedule?.location || "",
  })

  const userOptions = users.map((user) => ({
    value: user.id,
    label: `${user.name} (${user.studentId})`,
  }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = schedule
        ? `/api/admin/schedule/${schedule.id}`
        : "/api/admin/schedule"
      const method = schedule ? "PUT" : "POST"

      if (formData.userIds.length === 0) {
        alert("Pilih minimal satu mahasiswa")
        setLoading(false)
        return
      }

      const payload = {
        userIds: formData.userIds,
        courseId: formData.courseId && formData.courseId !== "none" && formData.courseId !== "" ? formData.courseId : null,
        title: formData.title.trim(),
        description: formData.description?.trim() || null,
        startTime: formData.startTime,
        endTime: formData.endTime,
        type: formData.type,
        location: formData.location?.trim() || null,
      }

      console.log("Submitting schedule:", payload)

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

          if (response.ok) {
            router.push("/schedule")
            router.refresh()
          } else {
        let errorMessage = "Gagal menyimpan jadwal"
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.message || errorMessage
          console.error("Error response:", errorData)
          if (errorData.details) {
            console.error("Error details:", errorData.details)
          }
        } catch (e) {
          console.error("Failed to parse error response:", e)
          errorMessage = `Error ${response.status}: ${response.statusText}`
        }
        alert(errorMessage)
      }
    } catch (error: any) {
      console.error("Error submitting form:", error)
      alert(`Terjadi kesalahan: ${error?.message || "Unknown error"}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informasi Jadwal</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="userIds">
                Mahasiswa (Bisa pilih lebih dari satu)
              </Label>
              <MultiSelect
                options={userOptions}
                selected={formData.userIds}
                onChange={(selected) => setFormData({ ...formData, userIds: selected })}
                placeholder="Pilih mahasiswa (bisa lebih dari satu)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="courseId">Mata Kuliah (Opsional)</Label>
              <Select
                value={formData.courseId || "none"}
                onValueChange={(value) => setFormData({ ...formData, courseId: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih mata kuliah (opsional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tidak ada</SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.code} - {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Judul</Label>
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
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startTime">Waktu Mulai</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">Waktu Selesai</Label>
              <Input
                id="endTime"
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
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
                  <SelectItem value="class">Class</SelectItem>
                  <SelectItem value="exam">Exam</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Lokasi</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Lab. Komputer 1"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : schedule ? "Update Jadwal" : "Tambah Jadwal"}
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


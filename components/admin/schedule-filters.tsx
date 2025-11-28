"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Filter, Search, X, Calendar as CalendarIcon } from "lucide-react"
import { format } from "date-fns"

interface Course {
  id: string
  code: string
  name: string
}

interface ScheduleFiltersProps {
  courses: Course[]
  searchParams: {
    type?: string
    courseId?: string
    startDate?: string
    endDate?: string
    search?: string
  }
}

export function ScheduleFilters({ courses, searchParams }: ScheduleFiltersProps) {
  const router = useRouter()
  const [search, setSearch] = useState(searchParams.search || "")
  const [type, setType] = useState(searchParams.type || "all")
  const [courseId, setCourseId] = useState(searchParams.courseId || "all")
  const [startDate, setStartDate] = useState(
    searchParams.startDate ? format(new Date(searchParams.startDate), "yyyy-MM-dd") : ""
  )
  const [endDate, setEndDate] = useState(
    searchParams.endDate ? format(new Date(searchParams.endDate), "yyyy-MM-dd") : ""
  )

  const hasFilters = type !== "all" || courseId !== "all" || startDate || endDate || search

  const applyFilters = () => {
    const newParams = new URLSearchParams()
    
    if (type !== "all") newParams.set("type", type)
    if (courseId !== "all") newParams.set("courseId", courseId)
    if (startDate) newParams.set("startDate", startDate)
    if (endDate) newParams.set("endDate", endDate)
    if (search) newParams.set("search", search)

    router.push(`/schedule?${newParams.toString()}`)
  }

  const clearFilters = () => {
    setType("all")
    setCourseId("all")
    setStartDate("")
    setEndDate("")
    setSearch("")
    router.push("/schedule")
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    applyFilters()
  }

  return (
    <Card className="border-neutral-200 dark:border-neutral-800">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <Input
                placeholder="Cari jadwal..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="outline">
              <Search className="h-4 w-4 mr-2" />
              Cari
            </Button>
          </form>

          {/* Filters */}
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                <Filter className="h-3 w-3" />
                Tipe Jadwal
              </label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  <SelectItem value="class">Class</SelectItem>
                  <SelectItem value="exam">Exam</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                <CalendarIcon className="h-3 w-3" />
                Mata Kuliah
              </label>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua Mata Kuliah" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Mata Kuliah</SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.code} - {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Tanggal Mulai
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Tanggal Akhir
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <div className="flex gap-2">
              <Button onClick={applyFilters} size="sm">
                Terapkan Filter
              </Button>
              {hasFilters && (
                <Button onClick={clearFilters} variant="outline" size="sm">
                  <X className="h-4 w-4 mr-2" />
                  Hapus Filter
                </Button>
              )}
            </div>
            {hasFilters && (
              <p className="text-xs text-neutral-500">
                Filter aktif: {[
                  type !== "all" && `Tipe: ${type}`,
                  courseId !== "all" && "Mata Kuliah",
                  startDate && "Tanggal Mulai",
                  endDate && "Tanggal Akhir",
                  search && "Pencarian",
                ].filter(Boolean).join(", ")}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'booksapp';
  readonly APIUrl = "http://localhost:5038/api/books/";

  constructor(private http: HttpClient) {}

  books: any[] = [];

  formTitle = '';
  formDesc = '';
  formPrice = '';
  formAuthor = '';
  formGenre = '';

  editMode = false;
  editingId: any = null;

  ngOnInit() {
    this.refreshBooks();
  }

  refreshBooks() {
    this.http.get(this.APIUrl + 'GetBooks').subscribe(data => {
      this.books = data as any[];
    });
  }

  addBook() {
    if (!this.formTitle.trim() || !this.formPrice) {
      alert("Title and price are required.");
      return;
    }

    const formData = new FormData();
    formData.append("title", this.formTitle.trim());
    formData.append("description", this.formDesc.trim());
    formData.append("price", this.formPrice.toString());
    formData.append("author", this.formAuthor.trim());
    formData.append("genre", this.formGenre.trim());

    this.http.post(this.APIUrl + 'AddBook', formData).subscribe({
      next: () => {
        this.clearForm();
        this.refreshBooks();
      },
      error: (err) => alert('Add failed: ' + JSON.stringify(err.error))
    });
  }

  startEdit(book: any) {
    this.editMode = true;
    this.editingId = book.id;
    this.formTitle = book.title;
    this.formDesc = book.desc || '';
    this.formPrice = book.price;
    this.formAuthor = book.author || '';
    this.formGenre = book.genre || '';

    document.querySelector('.form-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  updateBook() {
    if (!this.formTitle.trim() || !this.formPrice) {
      alert("Title and price are required.");
      return;
    }

    const formData = new FormData();
    formData.append("title", this.formTitle.trim());
    formData.append("description", this.formDesc.trim());
    formData.append("price", this.formPrice.toString());
    formData.append("author", this.formAuthor.trim());
    formData.append("genre", this.formGenre.trim());

    this.http.put(this.APIUrl + 'UpdateBook/' + this.editingId, formData).subscribe({
      next: () => {
        alert('Book updated successfully!');
        this.cancelEdit();
        this.refreshBooks();
      },
      error: (err) => alert('Update failed: ' + JSON.stringify(err.error))
    });
  }

  cancelEdit() {
    this.editMode = false;
    this.editingId = null;
    this.clearForm();
  }

  clearForm() {
    this.formTitle = '';
    this.formDesc = '';
    this.formPrice = '';
    this.formAuthor = '';
    this.formGenre = '';
  }

  deleteBook(id: any) {
    if (!confirm("Are you sure you want to delete this book?")) return;

    this.http.delete(this.APIUrl + 'DeleteBook?id=' + id).subscribe({
      next: () => {
        if (this.editingId === id) this.cancelEdit();
        this.refreshBooks();
      },
      error: (err) => alert('Delete failed: ' + JSON.stringify(err.error))
    });
  }
}

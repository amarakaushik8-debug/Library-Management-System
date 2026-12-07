import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError, MEMBER_STATUSES, Member, MemberStatus } from '../../../core/models/library.models';
import { MemberService } from '../../../core/services/member.service';
import { ToastService } from '../../../core/services/toast.service';
import { LibraryValidators, applyServerErrors, fieldError, today } from '../../../shared/validators/library.validators';

/** Member registration (/members/new) and profile edit (/members/:id/edit). */
@Component({
  selector: 'app-member-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './member-form.component.html',
})
export class MemberFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private memberService = inject(MemberService);
  private router = inject(Router);
  private toast = inject(ToastService);

  id = input<string>();
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  statuses = MEMBER_STATUSES;
  maxDate = today();

  form = this.fb.nonNullable.group({
    membershipNumber: ['', [Validators.required, Validators.maxLength(20)]],
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', LibraryValidators.phone],
    joinDate: [today(), [Validators.required, LibraryValidators.notFuture]],
    memberStatus: ['ACTIVE' as MemberStatus, Validators.required],
  });

  ngOnInit() {
    if (this.id()) {
      this.loading.set(true);
      this.memberService.getById(+this.id()!).subscribe({
        next: m => { this.form.patchValue({ ...m, phone: m.phone ?? '' }); this.loading.set(false); },
        error: e => { this.error.set(e.message); this.loading.set(false); },
      });
    }
  }

  err(name: string, label: string) { return fieldError(this.form, name, label); }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    const member = this.form.getRawValue() as Member;
    const req = this.id() ? this.memberService.update(+this.id()!, member) : this.memberService.create(member);
    req.subscribe({
      next: saved => {
        this.toast.success(`Member ${saved.fullName} saved`);
        this.router.navigate(['/members', saved.memberId]);
      },
      error: (e: ApiError) => {
        applyServerErrors(this.form, e.fieldErrors);
        this.error.set(e.message);
        this.saving.set(false);
      },
    });
  }
}

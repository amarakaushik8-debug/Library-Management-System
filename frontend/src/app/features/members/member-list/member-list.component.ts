import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MEMBER_STATUSES, Member, MemberStatus } from '../../../core/models/library.models';
import { ConfirmService } from '../../../core/services/confirm.service';
import { MemberService } from '../../../core/services/member.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-member-list',
  imports: [RouterLink, FormsModule, DataTableComponent],
  templateUrl: './member-list.component.html',
})
export class MemberListComponent implements OnInit {
  private memberService = inject(MemberService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  members = signal<Member[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  search = '';
  status: MemberStatus | '' = '';
  statuses = MEMBER_STATUSES;

  columns: Column[] = [
    { key: 'membershipNumber', label: 'Membership No.' },
    { key: 'fullName', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'joinDate', label: 'Joined', type: 'date' },
    { key: 'memberStatus', label: 'Status', type: 'status' },
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.memberService.getAll(this.search, this.status).subscribe({
      next: m => { this.members.set(m); this.loading.set(false); },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  async remove(m: Member) {
    const ok = await this.confirm.confirm({
      title: 'Delete member', danger: true, confirmText: 'Delete',
      message: `Delete ${m.fullName}? Members with loan or reservation history cannot be deleted; set them to INACTIVE instead.`,
    });
    if (!ok) return;
    this.memberService.delete(m.memberId!).subscribe({
      next: () => { this.toast.success('Member deleted'); this.load(); },
      error: e => this.toast.error(e.message),
    });
  }
}

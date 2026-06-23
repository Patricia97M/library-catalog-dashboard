import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Param,
  Query,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Inject,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import { CreateBookDto } from '../../../application/book/dtos/create-book.dto';
import { UpdateBookDto } from '../../../application/book/dtos/update-book.dto';
import { UpdateStockDto } from '../../../application/book/dtos/update-stock.dto';
import { ListBooksQueryDto } from '../../../application/book/dtos/list-books-query.dto';
import type { BookResponseDto } from '../../../application/book/dtos/book-response.dto';

@ApiTags('Books')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('books')
export class BooksController {
  constructor(
    @Inject('createBookUseCase')
    private readonly createBook: (
      dto: CreateBookDto,
    ) => Promise<BookResponseDto>,
    @Inject('getBookUseCase')
    private readonly getBook: (id: string) => Promise<BookResponseDto>,
    @Inject('listBooksUseCase')
    private readonly listBooks: (query: ListBooksQueryDto) => Promise<{
      data: BookResponseDto[];
      meta: { total: number; page: number; limit: number };
    }>,
    @Inject('updateBookUseCase')
    private readonly updateBook: (
      id: string,
      dto: UpdateBookDto,
    ) => Promise<BookResponseDto>,
    @Inject('deleteBookUseCase')
    private readonly deleteBook: (id: string) => Promise<void>,
    @Inject('updateStockUseCase')
    private readonly updateStockHandler: (
      id: string,
      dto: UpdateStockDto,
    ) => Promise<BookResponseDto>,
    @Inject('discontinueBookUseCase')
    private readonly discontinueBook: (id: string) => Promise<BookResponseDto>,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new book' })
  async create(@Body() dto: CreateBookDto): Promise<BookResponseDto> {
    return this.createBook(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List books with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'author', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'sortBy', required: false })
  @ApiQuery({ name: 'order', required: false, enum: ['asc', 'desc'] })
  async list(@Query() query: ListBooksQueryDto) {
    return this.listBooks(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a book by ID' })
  async getById(@Param('id') id: string): Promise<BookResponseDto> {
    return this.getBook(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a book' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBookDto,
  ): Promise<BookResponseDto> {
    return this.updateBook(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a book' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.deleteBook(id);
  }

  @Patch(':id/stock')
  @ApiOperation({ summary: 'Update stock (delta)' })
  async updateStock(
    @Param('id') id: string,
    @Body() dto: UpdateStockDto,
  ): Promise<BookResponseDto> {
    return this.updateStockHandler(id, dto);
  }

  @Patch(':id/discontinue')
  @ApiOperation({ summary: 'Discontinue a book (terminal)' })
  async discontinue(@Param('id') id: string): Promise<BookResponseDto> {
    return this.discontinueBook(id);
  }
}

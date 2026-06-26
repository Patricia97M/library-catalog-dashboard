import {
  Controller,
  Get,
  Post,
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
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import { CreateBookDto } from '../../../application/book/dtos/create-book.dto';
import { UpdateBookDto } from '../../../application/book/dtos/update-book.dto';
import { UpdateStockDto } from '../../../application/book/dtos/update-stock.dto';
import { ListBooksQueryDto } from '../../../application/book/dtos/list-books-query.dto';
import { BookResponseDto } from '../../../application/book/dtos/book-response.dto';
import { PaginatedBooksResponseDto } from '../../../application/common/dtos/paginated-result.dto';
import { ProblemDetailsDto } from '../../../application/common/dtos/problem-details.dto';
import { BookStatus } from '../../../domain/book/enums/book-status.enum';
import { Format } from '../../../domain/book/enums/format.enum';
import { StockType } from '../../../domain/book/enums/stock-type.enum';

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
  @ApiCreatedResponse({ type: BookResponseDto, description: 'Book created successfully' })
  @ApiBadRequestResponse({ type: ProblemDetailsDto, description: 'Validation error' })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async create(@Body() dto: CreateBookDto): Promise<BookResponseDto> {
    return this.createBook(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List books with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'author', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'status', required: false, enum: BookStatus })
  @ApiQuery({ name: 'format', required: false, enum: Format })
  @ApiQuery({ name: 'stockType', required: false, enum: StockType })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'sortBy', required: false })
  @ApiQuery({ name: 'order', required: false, enum: ['asc', 'desc'] })
  @ApiOkResponse({ type: PaginatedBooksResponseDto })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async list(
    @Query() query: ListBooksQueryDto,
  ): Promise<{ data: BookResponseDto[]; meta: { total: number; page: number; limit: number } }> {
    return this.listBooks(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a book by ID' })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiNotFoundResponse({ type: ProblemDetailsDto })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async getById(@Param('id') id: string): Promise<BookResponseDto> {
    return this.getBook(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a book' })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiBadRequestResponse({ type: ProblemDetailsDto })
  @ApiNotFoundResponse({ type: ProblemDetailsDto })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBookDto,
  ): Promise<BookResponseDto> {
    return this.updateBook(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a book' })
  @ApiNoContentResponse({ description: 'Book deleted successfully' })
  @ApiNotFoundResponse({ type: ProblemDetailsDto })
  @ApiConflictResponse({
    type: ProblemDetailsDto,
    description: 'Cannot delete a discontinued book',
  })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async delete(@Param('id') id: string): Promise<void> {
    return this.deleteBook(id);
  }

  @Patch(':id/stock')
  @ApiOperation({ summary: 'Update stock (delta)' })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiBadRequestResponse({ type: ProblemDetailsDto })
  @ApiNotFoundResponse({ type: ProblemDetailsDto })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async updateStock(
    @Param('id') id: string,
    @Body() dto: UpdateStockDto,
  ): Promise<BookResponseDto> {
    return this.updateStockHandler(id, dto);
  }

  @Patch(':id/discontinue')
  @ApiOperation({ summary: 'Discontinue a book (terminal)' })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiNotFoundResponse({ type: ProblemDetailsDto })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async discontinue(@Param('id') id: string): Promise<BookResponseDto> {
    return this.discontinueBook(id);
  }
}
